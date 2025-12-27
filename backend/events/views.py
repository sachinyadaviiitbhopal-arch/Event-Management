from rest_framework import generics, permissions, filters, status, viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from .models import Event, Enrollment
from .serializers import EventSerializer, EnrollmentSerializer
from django.utils import timezone

class IsFacilitator(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and hasattr(request.user, 'profile') and request.user.profile.role == 'FACILITATOR'

class IsSeeker(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and hasattr(request.user, 'profile') and request.user.profile.role == 'SEEKER'

class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.created_by == request.user

class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.all().order_by('starts_at')
    serializer_class = EventSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = {
        'location': ['exact', 'icontains'],
        'language': ['exact', 'icontains'],
        'starts_at': ['gte', 'lte'],
    }
    search_fields = ['title', 'description']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsFacilitator()]
        return [permissions.AllowAny()]

    def check_object_permissions(self, request, obj):
        """Check object-level permissions for update/delete operations"""
        super().check_object_permissions(request, obj)
        if self.action in ['update', 'partial_update', 'destroy']:
            if obj.created_by != request.user:
                self.permission_denied(
                    request,
                    message='You do not have permission to modify this event.'
                )

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'], permission_classes=[IsFacilitator])
    def my_events(self, request):
        events = Event.objects.filter(created_by=request.user)
        serializer = self.get_serializer(events, many=True)
        return Response(serializer.data)

class EnrollmentViewSet(viewsets.ModelViewSet):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsSeeker]
    http_method_names = ['get', 'post', 'patch']

    def get_queryset(self):
        return Enrollment.objects.filter(seeker=self.request.user)

    def create(self, request, *args, **kwargs):
        # Custom logic for enroll
        event_id = request.data.get('event')
        try:
            event = Event.objects.get(id=event_id)
        except Event.DoesNotExist:
            return Response({"error": "Event not found"}, status=status.HTTP_404_NOT_FOUND)

        if event.capacity is not None:
             enrolled_count = event.enrollments.filter(status='ENROLLED').count()
             if enrolled_count >= event.capacity:
                 return Response({"error": "Event is full"}, status=status.HTTP_400_BAD_REQUEST)

        # Check existing enrollment
        existing = Enrollment.objects.filter(event=event, seeker=request.user)
        if existing.exists():
            enrollment = existing.first()
            if enrollment.status == 'ENROLLED':
                return Response({"error": "Already enrolled"}, status=status.HTTP_400_BAD_REQUEST)
            else:
                enrollment.status = 'ENROLLED'
                enrollment.save()
                return Response(EnrollmentSerializer(enrollment).data)

        # Create new
        enrollment = Enrollment.objects.create(event=event, seeker=request.user, status='ENROLLED')
        return Response(EnrollmentSerializer(enrollment).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel(self, request, pk=None):
        enrollment = self.get_object()
        enrollment.status = 'CANCELED'
        enrollment.save()
        return Response({"message": "Enrollment canceled"})
