from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime, timezone
from core.mongo import get_col

def oid(s):
    try: return ObjectId(s)
    except: return None

def ser(doc):
    if not doc: return None
    doc['_id'] = str(doc['_id'])
    return doc

@api_view(['GET', 'POST'])
def projects_list(request):
    col = get_col('projects')
    if request.method == 'GET':
        return Response([ser(d) for d in col.find().sort('created_at', -1)])
    data = request.data
    if not data.get('name'):
        return Response({'error': 'name required'}, status=400)
    now = datetime.now(timezone.utc).isoformat()
    doc = {'name': data['name'].strip(), 'description': data.get('description','').strip(),
           'color': data.get('color','#006D77'), 'icon': data.get('icon','📋'),
           'created_at': now, 'updated_at': now}
    result = col.insert_one(doc)
    doc['_id'] = str(result.inserted_id)
    return Response(doc, status=201)

@api_view(['GET', 'PUT', 'DELETE'])
def project_detail(request, pk):
    col = get_col('projects')
    _id = oid(pk)
    if not _id: return Response({'error': 'invalid id'}, status=400)
    doc = col.find_one({'_id': _id})
    if not doc: return Response({'error': 'not found'}, status=404)
    if request.method == 'GET':
        return Response(ser(doc))
    if request.method == 'PUT':
        data = request.data
        upd = {'updated_at': datetime.now(timezone.utc).isoformat()}
        for f in ('name','description','color','icon'):
            if f in data: upd[f] = data[f]
        col.update_one({'_id': _id}, {'$set': upd})
        doc.update(upd)
        return Response(ser(doc))
    get_col('tasks').delete_many({'project_id': pk})
    col.delete_one({'_id': _id})
    return Response(status=204)

@api_view(['GET'])
def project_stats(request, pk):
    tc = get_col('tasks')
    total = tc.count_documents({'project_id': pk})
    done  = tc.count_documents({'project_id': pk, 'done': True})
    pct   = round(done/total*100) if total else 0
    pipeline = [
        {'$match': {'project_id': pk}},
        {'$group': {'_id': '$phase', 'total': {'$sum': 1}, 'done': {'$sum': {'$cond': ['$done',1,0]}}}},
        {'$sort': {'_id': 1}},
    ]
    phases = list(tc.aggregate(pipeline))
    return Response({'total': total, 'done': done, 'pct': pct, 'phases': phases})
