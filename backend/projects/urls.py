from django.urls import path
from . import views

urlpatterns = [
    path('projects/',            views.projects_list,   name='projects-list'),
    path('projects/<str:pk>/',   views.project_detail,  name='project-detail'),
    path('projects/<str:pk>/stats/', views.project_stats, name='project-stats'),
]
