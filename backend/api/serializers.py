from rest_framework import serializers
from .models import User, Donor, Hospital, BloodRequest, BloodInventory, DonationCamp, DonationSchedule, StockTransfer, Patient, BloodSupply, EmergencyRequest, Inventory, HospitalRequest


# -------------------------
# User Serializer
# -------------------------
class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'user_type', 'password']

    def create(self, validated_data):
        user = User(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            user_type=validated_data.get('user_type', 'donor')
        )
        user.set_password(validated_data['password'])  
        user.save()
        return user


# -------------------------
# Donor Serializer
# -------------------------
class DonorSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    eligible = serializers.SerializerMethodField()
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Donor
        fields = [
            'id', 'user', 'name', 'blood_group', 'age', 'weight',
            'medical_conditions', 'is_approved', 'last_donation',
            'points', 'eligible','phone', 'email'
        ]
        read_only_fields = ['user', 'points', 'is_approved', 'last_donation']

    def get_eligible(self, obj):
        return obj.is_eligible()



# -------------------------
# Blood Request Serializer
# -------------------------
class BloodRequestSerializer(serializers.ModelSerializer):
    requester = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = BloodRequest
        fields = ['id', 'requester', 'blood_group', 'quantity', 'urgency', 'status', 'created_at']
        read_only_fields = ['created_at']


# -------------------------
# Blood Inventory Serializer
# -------------------------
class BloodInventorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BloodInventory
        fields = "__all__"




class StockTransferSerializer(serializers.ModelSerializer):
    class Meta:
        model = StockTransfer
        fields = "__all__"


# -------------------------
# Hospital Serializer
# -------------------------
class HospitalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hospital
        fields = ["id", "user", "name", "location", "contact", "approved"]
        read_only_fields = ["user", "approved"]  


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = "__all__"


class BloodSupplySerializer(serializers.ModelSerializer):
    available_units = serializers.SerializerMethodField()

    class Meta:
        model = BloodSupply
        fields = "__all__"

    def get_available_units(self, obj):
        return obj.available_units()

class EmergencyRequestSerializer(serializers.ModelSerializer):
    from_hospital_id = serializers.IntegerField(source="from_hospital.id", read_only=True)
    from_hospital_name = serializers.CharField(source="from_hospital.name", read_only=True)

    to_hospital = serializers.PrimaryKeyRelatedField(
        queryset=Hospital.objects.filter(approved=True)  
    )
    to_hospital_id = serializers.IntegerField(source="to_hospital.id", read_only=True)
    to_hospital_name = serializers.CharField(source="to_hospital.name", read_only=True)

    
    fulfilled_by_id = serializers.IntegerField(source="fulfilled_by.id", read_only=True)
    fulfilled_by_name = serializers.CharField(source="fulfilled_by.name", read_only=True)
    fulfilled_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = EmergencyRequest
        fields = [
            "id",
            "from_hospital_id", "from_hospital_name",
            "to_hospital",       
            "to_hospital_id", "to_hospital_name",
            "blood_group",
            "units_requested",
            "status",
            "created_at",
            
            "fulfilled_by_id", "fulfilled_by_name",
            "fulfilled_at",
        ]
        read_only_fields = [
            "from_hospital_id", "from_hospital_name",
            "to_hospital_id", "to_hospital_name",
            "status", "created_at",
            "fulfilled_by_id", "fulfilled_by_name", "fulfilled_at",  
        ]


class InventorySerializer(serializers.ModelSerializer):
    hospital_name = serializers.CharField(source="hospital.name", read_only=True)

    class Meta:
        model = Inventory
        fields = ["id", "hospital", "hospital_name", "blood_group", "units"]
        read_only_fields = ["hospital", "hospital_name"]



class HospitalRequestSerializer(serializers.ModelSerializer):
    hospital_name = serializers.CharField(source="hospital.name", read_only=True)
    units_sent = serializers.IntegerField(read_only=True)  

    class Meta:
        model = HospitalRequest
        fields = "__all__"
        extra_kwargs = {
            "hospital": {"read_only": True},  
        }





# -------------------------
# Donation Camp Serializer
# -------------------------
class DonationCampSerializer(serializers.ModelSerializer):
    organizer = serializers.PrimaryKeyRelatedField(read_only=True)
    participants = serializers.PrimaryKeyRelatedField(many=True, queryset=Donor.objects.all(), required=False)

    class Meta:
        model = DonationCamp
        fields = ['id', 'name', 'date', 'location', 'organizer', 'participants']


# -------------------------
# Donation Schedule Serializer
# -------------------------
class DonationScheduleSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(source="donor.name", read_only=True)
    camp_name = serializers.CharField(source="camp.name", read_only=True)
    camp_location = serializers.CharField(source="camp.location", read_only=True)

    class Meta:
        model = DonationSchedule
        fields = [
            'id', 'donor', 'donor_name',
            'camp', 'camp_name', 'camp_location',
            'date', 'status', 'quantity'   
        ]
        read_only_fields = ['donor']


