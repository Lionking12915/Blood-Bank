from rest_framework.response import Response
from django.db import models
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from datetime import date, timedelta
from rest_framework import status
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from .models import (
    User, Donor, Hospital, BloodRequest, BloodInventory,
    DonationCamp, DonationSchedule, StockTransfer, Patient, BloodSupply, EmergencyRequest, Inventory, HospitalRequest
)
from .serializers import (
    UserSerializer, DonorSerializer, HospitalSerializer,
    BloodRequestSerializer, BloodInventorySerializer,
    DonationCampSerializer, DonationScheduleSerializer, StockTransferSerializer, PatientSerializer, BloodSupplySerializer, EmergencyRequestSerializer ,InventorySerializer, HospitalRequestSerializer
)


# ---------------------------
# Helper: Token generator
# ---------------------------
def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


# ---------------------------
# Auth: Register & Login
# ---------------------------
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()

        
        if user.user_type == "donor":
            Donor.objects.create(
                user=user,
                name=request.data.get("name", user.username), 
                blood_group=request.data.get("blood_group", ""),
                age=request.data.get("age", None),
                weight=request.data.get("weight", None),
                medical_conditions=request.data.get("medical_conditions", ""),
                 phone=request.data.get("phone", "")
            )
        
        elif user.user_type == "hospital":
            print("Incoming hospital data:", request.data)  
            Hospital.objects.create(
                user=user,
                name=request.data.get("hospital_name") or request.data.get("name", user.username),
                location=request.data.get("location", "Unknown"),
                contact=request.data.get("contact", "0000000000"),
                approved=False
            )

        

        tokens = get_tokens_for_user(user)
        return Response({
            "message": "User registered successfully!",
            "user": UserSerializer(user).data,
            "tokens": tokens
        }, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)

    if user:
        tokens = get_tokens_for_user(user)
        return Response({
            'message': 'Login successful!',
            'user': {'id': user.id, 'username': user.username, 'user_type': user.user_type},
            'tokens': tokens
        }, status=status.HTTP_200_OK)
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------
# Admin Report
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_report(request):
    return Response({
        'total_donors': Donor.objects.count(),
        'total_blood_requests': BloodRequest.objects.count(),
        'total_inventory_items': BloodInventory.objects.count(),
        'total_hospitals': Hospital.objects.count(),
        'total_camps': DonationCamp.objects.count(),
    })


# ---------------------------
# Donor CRUD
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAdminUser]) 
def donor_list(request):
    donors = Donor.objects.all()
    serializer = DonorSerializer(donors, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donor_detail(request, pk):
    try:
        donor = Donor.objects.get(id=pk)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor not found'}, status=status.HTTP_404_NOT_FOUND)
    serializer = DonorSerializer(donor)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def donor_create(request):
    serializer = DonorSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def donor_update(request, pk):
    try:
        donor = Donor.objects.get(id=pk)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor not found'}, status=status.HTTP_404_NOT_FOUND)
    serializer = DonorSerializer(donor, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def donor_delete(request, pk):
    try:
        donor = Donor.objects.get(id=pk)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor not found'}, status=status.HTTP_404_NOT_FOUND)
    donor.delete()
    return Response({'message': 'Donor deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# Donor Module (New Features)
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donor_check_eligibility(request):
    """Check if logged-in donor is eligible to donate + approval status"""
    try:
        donor = Donor.objects.get(user=request.user)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor profile not found'}, status=status.HTTP_404_NOT_FOUND)

    return Response({
        'eligible': donor.is_eligible(),
        'approved': donor.is_approved,   
        'age': donor.age,
        'weight': donor.weight,
        'last_donation': donor.last_donation,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def donor_schedule_donation(request):
    """Schedule a donation for logged-in donor"""
    try:
        donor = Donor.objects.get(user=request.user)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor profile not found'}, status=status.HTTP_404_NOT_FOUND)

    data = request.data.copy()
    data['donor'] = donor.id
    serializer = DonationScheduleSerializer(data=data)

    if serializer.is_valid():
        donation = serializer.save(donor=donor)

        
        if donation.status == "completed":
            donor.points += 10
            donor.last_donation = donation.date
            donor.save()

           
            expiry = timezone.now().date() + timedelta(days=42) 
            location = donation.camp.location if donation.camp else (donation.location or "Main Blood Bank")
            camp_name = donation.camp.name if donation.camp else None  


            stock, _ = BloodInventory.objects.get_or_create(
                blood_group=donor.blood_group,
                location=location,
                camp_name=camp_name, 
                defaults={"quantity": 0, "expiry_date": expiry, "camp_name": camp_name}
            )
            stock.quantity += donation.quantity  
            stock.expiry_date = expiry
            stock.camp_name = camp_name
            stock.save()

        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)





@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donor_history(request):
    """View donation history of logged-in donor"""
    try:
        donor = Donor.objects.get(user=request.user)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor profile not found'}, status=status.HTTP_404_NOT_FOUND)

    history = DonationSchedule.objects.filter(donor=donor).order_by('-date')
    serializer = DonationScheduleSerializer(history, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donor_rewards(request):
    """View reward points of logged-in donor"""
    try:
        donor = Donor.objects.get(user=request.user)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor profile not found'}, status=status.HTTP_404_NOT_FOUND)

    return Response({
        'donor': donor.name,
        'points': donor.points,
        'certificate': donor.points >= 100,  
        'message': "Keep donating regularly to earn more rewards!"
    })


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def donor_approve(request, pk):
    try:
        donor = Donor.objects.get(id=pk)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor not found'}, status=status.HTTP_404_NOT_FOUND)

    donor.is_approved = True
    donor.save()
    return Response({'message': f'Donor {donor.name} approved!'})
    

# Reject donor
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def donor_reject(request, pk):
    try:
        donor = Donor.objects.get(id=pk)
    except Donor.DoesNotExist:
        return Response({'error': 'Donor not found'}, status=status.HTTP_404_NOT_FOUND)

    donor.is_approved = False
    donor.save()
    return Response({'message': f'Donor {donor.name} rejected!'})


# ---------------------------
# Cancel Donation
# ---------------------------
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def donor_cancel_donation(request, pk):
    """Cancel a scheduled donation"""
    try:
        donor = Donor.objects.get(user=request.user)
        donation = DonationSchedule.objects.get(id=pk, donor=donor)
    except (Donor.DoesNotExist, DonationSchedule.DoesNotExist):
        return Response({'error': 'Donation not found'}, status=status.HTTP_404_NOT_FOUND)

    if donation.status != "scheduled":
        return Response({'error': 'Only scheduled donations can be cancelled.'},
                        status=status.HTTP_400_BAD_REQUEST)

    donation.status = "cancelled"
    donation.save()
    return Response({'message': 'Donation cancelled successfully.'}, status=status.HTTP_200_OK)




# ---------------------------
# BloodRequest CRUD
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bloodrequest_list(request):
    requests = BloodRequest.objects.all()
    serializer = BloodRequestSerializer(requests, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def bloodrequest_create(request):
    serializer = BloodRequestSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(requester=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def bloodrequest_update(request, pk):
    try:
        req = BloodRequest.objects.get(id=pk)
    except BloodRequest.DoesNotExist:
        return Response({'error': 'BloodRequest not found'}, status=status.HTTP_404_NOT_FOUND)
    serializer = BloodRequestSerializer(req, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def bloodrequest_delete(request, pk):
    try:
        req = BloodRequest.objects.get(id=pk)
    except BloodRequest.DoesNotExist:
        return Response({'error': 'BloodRequest not found'}, status=status.HTTP_404_NOT_FOUND)
    req.delete()
    return Response({'message': 'Blood request deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# Request Module Enhancements
# ---------------------------

# Track my own requests
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_blood_requests(request):
    requests = BloodRequest.objects.filter(requester=request.user).order_by('-created_at')
    serializer = BloodRequestSerializer(requests, many=True)
    return Response(serializer.data)


# Mark a request as priority (admin only)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def bloodrequest_priority(request, pk):
    try:
        req = BloodRequest.objects.get(id=pk)
    except BloodRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)

    req.status = "priority"
    req.save()
    return Response({'message': f'Request {req.id} marked as PRIORITY!'})


# Real-Time Blood Availability
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_blood_availability(request, blood_group):
    stock = BloodInventory.objects.filter(blood_group=blood_group)
    total_units = sum([item.quantity for item in stock])

    return Response({
        "blood_group": blood_group,
        "available_units": total_units,
        "locations": [item.location for item in stock],
    })


# Direct Donor Contact 
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def compatible_donors(request, blood_group):
    donors = Donor.objects.filter(blood_group=blood_group, is_approved=True)
    return Response([
        {
            "id": d.id,
            "name": d.name,
            "last_donation": d.last_donation,
            "phone": d.phone,
            "email": d.user.email,  
        }
        for d in donors
    ])


# Approve request
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def bloodrequest_approve(request, pk):
    try:
        req = BloodRequest.objects.get(id=pk)
    except BloodRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)

    req.status = "approved"
    req.save()
    return Response({'message': f'Request {req.id} approved successfully!'})

# Reject request
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def bloodrequest_reject(request, pk):
    try:
        req = BloodRequest.objects.get(id=pk)
    except BloodRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)

    req.status = "rejected"
    req.save()
    return Response({'message': f'Request {req.id} rejected successfully!'})


# ---------------------------
# BloodInventory CRUD
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bloodinventory_list(request):
    inventory = BloodInventory.objects.all()
    serializer = BloodInventorySerializer(inventory, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def bloodinventory_create(request):
    data = request.data.copy()

    
    data["expiry_date"] = (timezone.now().date() + timedelta(days=42)).isoformat()

    serializer = BloodInventorySerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def bloodinventory_update(request, pk):
    try:
        stock = BloodInventory.objects.get(id=pk)
    except BloodInventory.DoesNotExist:
        return Response({'error': 'Inventory not found'}, status=status.HTTP_404_NOT_FOUND)
    serializer = BloodInventorySerializer(stock, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def bloodinventory_delete(request, pk):
    try:
        stock = BloodInventory.objects.get(id=pk)
    except BloodInventory.DoesNotExist:
        return Response({'error': 'Inventory not found'}, status=status.HTTP_404_NOT_FOUND)
    stock.delete()
    return Response({'message': 'Inventory deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# Expiry Alerts
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bloodinventory_expiry_alerts(request):
    today = timezone.now().date()
    upcoming = today + timedelta(days=30) 

    soon_expiring = BloodInventory.objects.filter(
        expiry_date__gte=today,     
        expiry_date__lte=upcoming   
    ).order_by('expiry_date')

    serializer = BloodInventorySerializer(soon_expiring, many=True)
    return Response(serializer.data)



@api_view(['POST'])
@permission_classes([IsAdminUser])
def stocktransfer_create(request):
    serializer = StockTransferSerializer(data=request.data)
    if serializer.is_valid():
        transfer = serializer.save(status="completed")  

        try:
            source = BloodInventory.objects.get(
                location=transfer.from_location,
                blood_group=transfer.blood_group,
                camp_name=getattr(transfer, "from_camp", None)  
            )
            source.quantity -= transfer.units
            source.save()
        except BloodInventory.DoesNotExist:
            pass  

        dest, created = BloodInventory.objects.get_or_create(
            location=transfer.to_location,
            blood_group=transfer.blood_group,
            camp_name=getattr(transfer, "to_camp", None),   
            defaults={'quantity': 0, 'expiry_date': transfer.created_at.date() + timedelta(days=42)}
        )
        dest.quantity += transfer.units
        dest.expiry_date = timezone.now().date() + timedelta(days=42)
        dest.save()

        return Response(StockTransferSerializer(transfer).data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bloodinventory_low_stock(request):
    low_stock = BloodInventory.objects.filter(quantity__lt=5)  
    serializer = BloodInventorySerializer(low_stock, many=True)
    return Response(serializer.data)



COMPATIBILITY = {
    "O-": ["O-"],
    "O+": ["O-", "O+"],
    "A-": ["O-", "A-"],
    "A+": ["O-", "O+", "A-", "A+"],
    "B-": ["O-", "B-"],
    "B+": ["O-", "O+", "B-", "B+"],
    "AB-": ["O-", "A-", "B-", "AB-"],
    "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
}

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_compatibility(request, recipient_group):
    compatible_groups = COMPATIBILITY.get(recipient_group, [])
    stock = BloodInventory.objects.filter(blood_group__in=compatible_groups)
    serializer = BloodInventorySerializer(stock, many=True)
    return Response({
        "recipient_group": recipient_group,
        "compatible_donors": compatible_groups,
        "available_stock": serializer.data
    })


# ---------------------------
# Hospital CRUD
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def hospital_list(request):
    try:
        current_hospital = request.user.hospital_profile
        hospitals = Hospital.objects.filter(approved=True).exclude(id=current_hospital.id)
    except Hospital.DoesNotExist:
        
        hospitals = Hospital.objects.filter(approved=True)

    serializer = HospitalSerializer(hospitals, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def hospital_detail(request, pk):
    try:
        hospital = Hospital.objects.get(id=pk)
    except Hospital.DoesNotExist:
        return Response({'error': 'Hospital not found'}, status=status.HTTP_404_NOT_FOUND)
    serializer = HospitalSerializer(hospital)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def hospital_create(request):
    serializer = HospitalSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def hospital_update(request, pk):
    try:
        hospital = Hospital.objects.get(id=pk)
    except Hospital.DoesNotExist:
        return Response({'error': 'Hospital not found'}, status=status.HTTP_404_NOT_FOUND)
    serializer = HospitalSerializer(hospital, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def hospital_delete(request, pk):
    try:
        hospital = Hospital.objects.get(id=pk)
    except Hospital.DoesNotExist:
        return Response({'error': 'Hospital not found'}, status=status.HTTP_404_NOT_FOUND)
    hospital.delete()
    return Response({'message': 'Hospital deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# Admin Approve / Reject Hospital
# ---------------------------
@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def hospital_approve(request, pk):
    try:
        hospital = Hospital.objects.get(id=pk)
        hospital.approved = True
        hospital.save()
        return Response({"message": "✅ Hospital approved successfully!"})
    except Hospital.DoesNotExist:
        return Response({"error": "Hospital not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def hospital_reject(request, pk):
    try:
        hospital = Hospital.objects.get(id=pk)
        hospital.approved = False
        hospital.save()
        return Response({"message": "❌ Hospital rejected!"})
    except Hospital.DoesNotExist:
        return Response({"error": "Hospital not found"}, status=status.HTTP_404_NOT_FOUND)


# ---------------------------
# Hospital Profile (self view)
# ---------------------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def hospital_profile(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    serializer = HospitalSerializer(hospital)
    return Response(serializer.data)


# ---------------------------
# Blood Supply Tracking (Hospital side)
# ---------------------------
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def blood_supply(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    if not hospital.approved:
        return Response({"error": "Hospital not approved yet"}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "GET":
        supplies = BloodSupply.objects.filter(hospital=hospital)
        serializer = BloodSupplySerializer(supplies, many=True)
        return Response(serializer.data)

    elif request.method == "POST":
        data = request.data.copy()
        data["hospital"] = hospital.id
        data.pop("expiry_date", None)

        serializer = BloodSupplySerializer(data=data)
        if serializer.is_valid():
            supply = serializer.save()
            
            inventory, _ = Inventory.objects.get_or_create(
                hospital=hospital, blood_group=supply.blood_group
            )
            inventory.update_units_from_supply()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------
# Use Supply (Hospital side)
# ---------------------------
@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def use_supply(request, pk):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    if not hospital.approved:
        return Response({"error": "Hospital not approved yet"}, status=status.HTTP_403_FORBIDDEN)

    try:
        supply = BloodSupply.objects.get(id=pk, hospital=hospital, status="available")
    except BloodSupply.DoesNotExist:
        return Response({"error": "Supply not found"}, status=status.HTTP_404_NOT_FOUND)

    units_to_use = int(request.data.get("units", 0))
    if units_to_use <= 0:
        return Response({"error": "Units must be greater than 0"}, status=status.HTTP_400_BAD_REQUEST)

    if supply.available_units() < units_to_use:
        return Response({"error": f"Not enough {supply.blood_group} units available"}, status=status.HTTP_400_BAD_REQUEST)

    supply.used_units += units_to_use
    if supply.available_units() == 0:
        supply.status = "used"
    supply.save()

    #  Update Inventory
    inventory, _ = Inventory.objects.get_or_create(
        hospital=hospital, blood_group=supply.blood_group
    )
    inventory.update_units_from_supply()

    return Response(
        {
            "message": f"✅ Deducted {units_to_use} units from {supply.blood_group}",
            "supply": BloodSupplySerializer(supply).data,
        },
        status=status.HTTP_200_OK
    )

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def blood_supply_delete(request, pk):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    if not hospital.approved:
        return Response({"error": "Hospital not approved yet"}, status=status.HTTP_403_FORBIDDEN)

    try:
        supply = BloodSupply.objects.get(id=pk, hospital=hospital)
    except BloodSupply.DoesNotExist:
        return Response({"error": "Supply not found"}, status=status.HTTP_404_NOT_FOUND)

    blood_group = supply.blood_group
    supply.delete()

   
    inventory, _ = Inventory.objects.get_or_create(hospital=hospital, blood_group=blood_group)
    inventory.update_units_from_supply()

    return Response({"message": "🗑️ Supply deleted successfully"}, status=status.HTTP_204_NO_CONTENT)

# ---------------------------
# Update Blood Supply (Hospital side)
# ---------------------------
@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def blood_supply_update(request, pk):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    if not hospital.approved:
        return Response({"error": "Hospital not approved yet"}, status=status.HTTP_403_FORBIDDEN)

    try:
        supply = BloodSupply.objects.get(id=pk, hospital=hospital)
    except BloodSupply.DoesNotExist:
        return Response({"error": "Supply not found"}, status=status.HTTP_404_NOT_FOUND)

    
    allowed_fields = ["blood_group", "received_units", "source", "storage_location", "status"]
    data = {k: v for k, v in request.data.items() if k in allowed_fields}

    serializer = BloodSupplySerializer(supply, data=data, partial=True)
    if serializer.is_valid():
        updated_supply = serializer.save()
        
        inventory, _ = Inventory.objects.get_or_create(
            hospital=hospital, blood_group=updated_supply.blood_group
        )
        inventory.update_units_from_supply()
        return Response(BloodSupplySerializer(updated_supply).data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



# ---------------------------
# Emergency Procurement (Hospital side)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def emergency_request(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    if not hospital.approved:
        return Response({"error": "Hospital not approved yet"}, status=status.HTTP_403_FORBIDDEN)

    data = request.data.copy()
    data["from_hospital"] = hospital.id
    serializer = EmergencyRequestSerializer(data=data)
    if serializer.is_valid():
        serializer.save(from_hospital=hospital, status="pending")  
        return Response(serializer.data, status=status.HTTP_201_CREATED)



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def emergency_requests_list(request):
    # If admin -> see all requests
    if request.user.is_staff or request.user.is_superuser:
        requests = EmergencyRequest.objects.all().order_by("-created_at")
        serializer = EmergencyRequestSerializer(requests, many=True)
        return Response(serializer.data)

    # Otherwise, must be hospital
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    requests = EmergencyRequest.objects.filter(
        models.Q(from_hospital=hospital) | models.Q(to_hospital=hospital)
    ).order_by("-created_at")
    serializer = EmergencyRequestSerializer(requests, many=True)
    return Response(serializer.data)



# ---------------------------
# Emergency Request Update/Delete
# ---------------------------
@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def emergency_request_update(request, pk):
    try:
        req = EmergencyRequest.objects.get(id=pk, from_hospital=request.user.hospital_profile)
    except EmergencyRequest.DoesNotExist:
        return Response({"error": "Request not found or not yours"}, status=status.HTTP_404_NOT_FOUND)

    serializer = EmergencyRequestSerializer(req, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def emergency_request_delete(request, pk):
    try:
        req = EmergencyRequest.objects.get(id=pk, from_hospital=request.user.hospital_profile)
    except EmergencyRequest.DoesNotExist:
        return Response({"error": "Request not found or not yours"}, status=status.HTTP_404_NOT_FOUND)

    req.delete()
    return Response({"message": "Request deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# Emergency Request Admin Approval

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def emergency_request_approve(request, pk):
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)

    try:
        req = EmergencyRequest.objects.get(id=pk)
    except EmergencyRequest.DoesNotExist:
        return Response({"error": "Request not found"}, status=status.HTTP_404_NOT_FOUND)

    req.status = "approved"
    req.save()
    return Response({"message": "Request approved"})


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def emergency_request_reject(request, pk):
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({"error": "Forbidden"}, status=status.HTTP_403_FORBIDDEN)

    try:
        req = EmergencyRequest.objects.get(id=pk)
    except EmergencyRequest.DoesNotExist:
        return Response({"error": "Request not found"}, status=status.HTTP_404_NOT_FOUND)

    req.status = "rejected"
    req.save()
    return Response({"message": "Request rejected"})


# ---------------------------
# Emergency Request Delete (Admin)
# ---------------------------
@api_view(["DELETE"])
@permission_classes([IsAdminUser])
def emergency_request_delete_admin(request, pk):
    try:
        req = EmergencyRequest.objects.get(id=pk)
    except EmergencyRequest.DoesNotExist:
        return Response({"error": "Request not found"}, status=status.HTTP_404_NOT_FOUND)

    req.delete()
    return Response({"message": "Request deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def emergency_request_fulfill(request, pk):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "Not a hospital"}, status=status.HTTP_403_FORBIDDEN)

    try:
        req = EmergencyRequest.objects.get(id=pk, to_hospital=hospital)
    except EmergencyRequest.DoesNotExist:
        return Response({"error": "Request not found or not assigned to you"}, status=status.HTTP_404_NOT_FOUND)

    if req.status != "approved":
        return Response({"error": "Request not approved yet"}, status=status.HTTP_400_BAD_REQUEST)

    #  Check if hospital has enough stock
    try:
        inventory_item = Inventory.objects.get(hospital=hospital, blood_group=req.blood_group)
    except Inventory.DoesNotExist:
        return Response({"error": "No inventory for this blood group"}, status=status.HTTP_400_BAD_REQUEST)

    if inventory_item.units < req.units_requested:
        return Response({"error": "Not enough units in stock"}, status=status.HTTP_400_BAD_REQUEST)

    #  Deduct from sender
    inventory_item.units -= req.units_requested
    inventory_item.save()

    # Add to receiver
    receiver_inventory, _ = Inventory.objects.get_or_create(
        hospital=req.from_hospital, blood_group=req.blood_group,
        defaults={"units": 0}
    )
    receiver_inventory.units += req.units_requested
    receiver_inventory.save()

    #  Update request with fulfillment
    req.status = "fulfilled"
    req.fulfilled_by = hospital          
    req.fulfilled_at = timezone.now()    
    req.save()

    return Response({"message": "Units sent successfully"})



# ---------------------------
# My own requests (sent by me)
# ---------------------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_emergency_requests(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "Not a hospital"}, status=status.HTTP_403_FORBIDDEN)

    requests = EmergencyRequest.objects.filter(
        from_hospital=hospital
    ).order_by("-created_at")

    serializer = EmergencyRequestSerializer(requests, many=True)
    return Response(serializer.data)


# ---------------------------
# Requests I must fulfill (sent to me)
# ---------------------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def fulfill_emergency_requests(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "Not a hospital"}, status=status.HTTP_403_FORBIDDEN)

    requests = EmergencyRequest.objects.filter(
        to_hospital=hospital, status="approved"
    ).order_by("-created_at")

    serializer = EmergencyRequestSerializer(requests, many=True)
    return Response(serializer.data)


# ---------------------------
# Hospital Inventory API
# ---------------------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def inventory_list(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "Not a hospital"}, status=status.HTTP_403_FORBIDDEN)

    inventory = Inventory.objects.filter(hospital=hospital)
    serializer = InventorySerializer(inventory, many=True)
    return Response(serializer.data)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def inventory_update(request, blood_group):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "Not a hospital"}, status=status.HTTP_403_FORBIDDEN)

    try:
        item = Inventory.objects.get(hospital=hospital, blood_group=blood_group)
    except Inventory.DoesNotExist:
        return Response({"error": "Blood group not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = InventorySerializer(item, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------
# Patient Records (Hospital side)
# ---------------------------
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def patient_records(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=status.HTTP_403_FORBIDDEN)

    if not hospital.approved:
        return Response({"error": "Hospital not approved yet"}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "GET":
        patients = Patient.objects.filter(hospital=hospital)
        serializer = PatientSerializer(patients, many=True)
        return Response(serializer.data)

    elif request.method == "POST":
        data = request.data.copy()
        data["hospital"] = hospital.id

        units_needed = int(data.get("units_used", 1))
        blood_group = data.get("blood_group")

        #  Check stock first
        try:
            supply = BloodSupply.objects.get(hospital=hospital, blood_group=blood_group, status="available")
            if supply.available_units() < units_needed:
                return Response(
                    {"error": f"Not enough {blood_group} units available"},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except BloodSupply.DoesNotExist:
            return Response(
                {"error": f"No available supply for {blood_group}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # If stock ok → create patient
        serializer = PatientSerializer(data=data)
        if serializer.is_valid():
            patient = serializer.save()
            supply.used_units += units_needed
            supply.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



# ---------------------------
# 🔹 Admin Viewpoints (global access)
# ---------------------------
@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_all_hospitals(request):
    hospitals = Hospital.objects.all()
    serializer = HospitalSerializer(hospitals, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_all_blood_supplies(request):
    supplies = BloodSupply.objects.all()
    serializer = BloodSupplySerializer(supplies, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_all_emergency_requests(request):
    requests = EmergencyRequest.objects.all().order_by("-created_at")
    serializer = EmergencyRequestSerializer(requests, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_all_patients(request):
    patients = Patient.objects.all()
    serializer = PatientSerializer(patients, many=True)
    return Response(serializer.data)


# ---------------------------
# Hospital Requests CRUD
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAdminUser])
def hospitalrequest_list(request):
    requests = HospitalRequest.objects.all()
    serializer = HospitalRequestSerializer(requests, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def hospitalrequest_create(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=403)

    serializer = HospitalRequestSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(hospital=hospital)  
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def hospitalrequest_update(request, pk):
    try:
        req = HospitalRequest.objects.get(id=pk)
    except HospitalRequest.DoesNotExist:
        return Response({'error': 'HospitalRequest not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = HospitalRequestSerializer(req, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def hospitalrequest_delete(request, pk):
    try:
        req = HospitalRequest.objects.get(id=pk)
    except HospitalRequest.DoesNotExist:
        return Response({'error': 'HospitalRequest not found'}, status=status.HTTP_404_NOT_FOUND)
    req.delete()
    return Response({'message': 'Hospital request deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# Hospital Module Enhancements
# ---------------------------

# Track my own requests (hospital-specific)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_hospital_requests(request):
    try:
        hospital = request.user.hospital_profile
    except Hospital.DoesNotExist:
        return Response({"error": "You are not registered as a hospital"}, status=403)

    requests = HospitalRequest.objects.filter(hospital=hospital).order_by('-created_at')
    serializer = HospitalRequestSerializer(requests, many=True)
    return Response(serializer.data)


# Mark request as priority (admin only)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def hospitalrequest_priority(request, pk):
    try:
        req = HospitalRequest.objects.get(id=pk)
    except HospitalRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)

    req.status = "priority"
    req.save()
    return Response({'message': f'Hospital request {req.id} marked as PRIORITY!'})


# ✅ Check real-time blood availability in approved hospitals
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def hospital_check_availability(request, blood_group):
    stock = BloodInventory.objects.filter(blood_group=blood_group)

    total_units = sum([item.quantity for item in stock])

    camp_data = [
        {
            "camp_name": item.camp_name or "Unknown Camp",
            "location": item.location,
            "units": item.quantity,
        }
        for item in stock
    ]

    return Response({
        "blood_group": blood_group,
        "available_units": total_units,
        "camps": camp_data,  
    })




# Direct donor contact for hospital (approved donors only)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def hospital_compatible_donors(request, blood_group):
    donors = Donor.objects.filter(blood_group=blood_group, is_approved=True)
    return Response([
        {
            "id": d.id,
            "name": d.name,
            "last_donation": d.last_donation,
            "phone": d.phone,
            "email": d.user.email,
        }
        for d in donors
    ])


# Approve hospital request (admin only)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def hospitalrequest_approve(request, pk):
    try:
        req = HospitalRequest.objects.get(id=pk)
    except HospitalRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)

    req.status = "approved"
    req.save()
    return Response({'message': f'Hospital request {req.id} approved successfully!'})


# Reject hospital request (admin only)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def hospitalrequest_reject(request, pk):
    try:
        req = HospitalRequest.objects.get(id=pk)
    except HospitalRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)

    req.status = "rejected"
    req.save()
    return Response({'message': f'Hospital request {req.id} rejected successfully!'})

# ---------------------------
# Send Units to Hospital
# ---------------------------
from django.db.models import F

@api_view(['POST'])
@permission_classes([IsAdminUser])
def send_units_to_hospital(request, pk):
    try:
        req = HospitalRequest.objects.get(id=pk)
    except HospitalRequest.DoesNotExist:
        return Response({'error': 'HospitalRequest not found'}, status=status.HTTP_404_NOT_FOUND)

    units_to_send = int(request.data.get("units", 0))
    if units_to_send <= 0:
        return Response({"error": "Invalid units"}, status=status.HTTP_400_BAD_REQUEST)

    # Check admin inventory
    inventory_items = BloodInventory.objects.filter(blood_group=req.blood_group).order_by("expiry_date")
    total_units = sum(item.quantity for item in inventory_items)
    if total_units < units_to_send:
        return Response({"error": "Not enough stock available"}, status=status.HTTP_400_BAD_REQUEST)

    # Deduct units from admin inventory 
    remaining = units_to_send
    for item in inventory_items:
        if remaining <= 0:
            break
        if item.quantity <= remaining:
            remaining -= item.quantity
            item.delete()
        else:
            item.quantity -= remaining
            item.save()
            remaining = 0

    # Update request status & units_sent
    req.status = "fulfilled"
    req.units_sent = units_to_send
    req.save()

    # Update hospital inventory
    inventory, created = Inventory.objects.get_or_create(
        hospital=req.hospital,
        blood_group=req.blood_group,
        defaults={"units": 0}
    )
    inventory.units = F('units') + units_to_send
    inventory.save()
    inventory.refresh_from_db() 

    return Response({
        "message": f"✅ {units_to_send} units sent to {req.hospital.name}",
        "request_id": req.id,
        "hospital": req.hospital.name,
        "blood_group": req.blood_group,
        "units_sent": req.units_sent,
        "hospital_units": inventory.units
    }, status=status.HTTP_200_OK)




# ---------------------------
# Donation Camp CRUD
# ---------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donationcamp_list(request):
    camps = DonationCamp.objects.all()
    serializer = DonationCampSerializer(camps, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def donationcamp_create(request):
    serializer = DonationCampSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(organizer=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def donationcamp_update(request, pk):
    try:
        camp = DonationCamp.objects.get(id=pk)
    except DonationCamp.DoesNotExist:
        return Response({'error': 'DonationCamp not found'}, status=status.HTTP_404_NOT_FOUND)
    serializer = DonationCampSerializer(camp, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def donationcamp_delete(request, pk):
    try:
        camp = DonationCamp.objects.get(id=pk)
    except DonationCamp.DoesNotExist:
        return Response({'error': 'DonationCamp not found'}, status=status.HTTP_404_NOT_FOUND)
    camp.delete()
    return Response({'message': 'Donation camp deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
