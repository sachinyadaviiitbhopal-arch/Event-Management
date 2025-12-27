from rest_framework import serializers
from .models import Event, Enrollment

class EventSerializer(serializers.ModelSerializer):
    created_by = serializers.StringRelatedField(read_only=True)
    available_seats = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = '__all__'
        read_only_fields = ('created_by', 'created_at', 'updated_at')

    def get_available_seats(self, obj):
        if obj.capacity is None:
            return None
        enrolled = obj.enrollments.filter(status='ENROLLED').count()
        return max(0, obj.capacity - enrolled)

class EnrollmentSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = Enrollment
        fields = ('id', 'event', 'event_title', 'status', 'created_at')
        read_only_fields = ('seeker', 'status', 'created_at')

    def create(self, validated_data):
        # Validation Logic logic in View or logic here need request user.
        # Serializer create doesn't automatically have request.user unless passed.
        # We'll rely on View to pass seeker or save with arg.
        return super().create(validated_data)
