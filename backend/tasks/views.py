from rest_framework.decorators import api_view
from rest_framework.response import Response
from bson import ObjectId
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
def tasks_list(request):
    col = get_col('tasks')
    if request.method == 'GET':
        project_id = request.GET.get('project_id')
        query = {'project_id': project_id} if project_id else {}
        return Response([ser(d) for d in col.find(query).sort([('phase',1),('order',1)])])
    data = request.data
    if not data.get('label') or not data.get('project_id'):
        return Response({'error': 'label and project_id required'}, status=400)
    now = datetime.now(timezone.utc).isoformat()
    # get max order in this phase
    phase = data.get('phase', 'General')
    last = col.find_one({'project_id': data['project_id'], 'phase': phase}, sort=[('order',-1)])
    order = (last['order'] + 1) if last else 0
    doc = {
        'project_id':  data['project_id'],
        'label':       data['label'].strip(),
        'phase':       phase,
        'tag':         data.get('tag', 'core'),
        'done':        False,
        'done_at':     None,
        'order':       order,
        'created_at':  now,
        'updated_at':  now,
    }
    result = col.insert_one(doc)
    doc['_id'] = str(result.inserted_id)
    return Response(doc, status=201)

@api_view(['GET', 'PUT', 'DELETE'])
def task_detail(request, pk):
    col = get_col('tasks')
    _id = oid(pk)
    if not _id: return Response({'error': 'invalid id'}, status=400)
    doc = col.find_one({'_id': _id})
    if not doc: return Response({'error': 'not found'}, status=404)
    if request.method == 'GET':
        return Response(ser(doc))
    if request.method == 'PUT':
        data = request.data
        upd = {'updated_at': datetime.now(timezone.utc).isoformat()}
        for f in ('label','phase','tag','order'):
            if f in data: upd[f] = data[f]
        if 'done' in data:
            upd['done'] = bool(data['done'])
            upd['done_at'] = datetime.now(timezone.utc).isoformat() if data['done'] else None
        col.update_one({'_id': _id}, {'$set': upd})
        doc.update(upd)
        return Response(ser(doc))
    col.delete_one({'_id': _id})
    return Response(status=204)

@api_view(['POST'])
def bulk_update(request):
    """Bulk toggle tasks done/undone. Body: {ids: [...], done: bool}"""
    col = get_col('tasks')
    ids  = [oid(i) for i in request.data.get('ids', []) if oid(i)]
    done = bool(request.data.get('done', False))
    now  = datetime.now(timezone.utc).isoformat()
    upd  = {'done': done, 'done_at': now if done else None, 'updated_at': now}
    col.update_many({'_id': {'$in': ids}}, {'$set': upd})
    return Response({'updated': len(ids)})

@api_view(['GET', 'POST'])
def phases_list(request):
    """List or create phases for a project."""
    col = get_col('phases')
    if request.method == 'GET':
        project_id = request.GET.get('project_id')
        query = {'project_id': project_id} if project_id else {}
        return Response([ser(d) for d in col.find(query).sort('order', 1)])
    data = request.data
    if not data.get('name') or not data.get('project_id'):
        return Response({'error': 'name and project_id required'}, status=400)
    now = datetime.now(timezone.utc).isoformat()
    last = col.find_one({'project_id': data['project_id']}, sort=[('order',-1)])
    order = (last['order'] + 1) if last else 0
    doc = {
        'project_id': data['project_id'],
        'name':       data['name'].strip(),
        'color':      data.get('color', '#006D77'),
        'order':      order,
        'created_at': now,
    }
    result = col.insert_one(doc)
    doc['_id'] = str(result.inserted_id)
    return Response(doc, status=201)

@api_view(['PUT', 'DELETE'])
def phase_detail(request, pk):
    col = get_col('phases')
    _id = oid(pk)
    if not _id: return Response({'error': 'invalid id'}, status=400)
    doc = col.find_one({'_id': _id})
    if not doc: return Response({'error': 'not found'}, status=404)
    if request.method == 'PUT':
        data = request.data
        upd = {}
        for f in ('name','color','order'): 
            if f in data: upd[f] = data[f]
        col.update_one({'_id': _id}, {'$set': upd})
        doc.update(upd)
        return Response(ser(doc))
    col.delete_one({'_id': _id})
    return Response(status=204)
