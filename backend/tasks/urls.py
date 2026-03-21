from django.urls import path
from . import views

urlpatterns = [
    path('tasks/',                  views.tasks_list,   name='tasks-list'),
    path('tasks/bulk/update/',      views.bulk_update,  name='bulk-update'),
    path('tasks/<str:pk>/',         views.task_detail,  name='task-detail'),
    path('phases/',                 views.phases_list,  name='phases-list'),
    path('phases/<str:pk>/',        views.phase_detail, name='phase-detail'),
]
