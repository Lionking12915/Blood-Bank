from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta


# -------------------------
# Custom User
# -------------------------
class User(AbstractUser):
    USER_TYPE_CHOICES = (
        ('admin', 'Admin'),
        ('donor', 'Donor'),
        ('hospital', 'Hospital'),
    )
    user_type = models.CharField(max_length=10, choices=USER_TYPE_CHOICES)


# -------------------------
# Donor Model
# -------------------------
class Donor(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    blood_group = models.CharField(max_length=3)
    phone = models.CharField(max_length=15, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    age = models.IntegerField(null=True, blank=True)   
    weight = models.FloatField(null=True, blank=True)  
    medical_conditions = models.TextField(blank=True, null=True)
    is_approved = models.BooleanField(default=False)   
    last_donation = models.DateField(null=True, blank=True)
    points = models.IntegerField(default=0)           

    def is_eligible(self):
        return self.age and self.weight and self.age >= 18 and self.weight >= 50


# -------------------------
# Blood Request
# -------------------------
class BloodRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('priority', 'Priority'),
    ]
    requester = models.ForeignKey(User, on_delete=models.CASCADE)
    blood_group = models.CharField(max_length=3)
    quantity = models.IntegerField()
    urgency = models.CharField(max_length=20)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)


# -------------------------
# Blood Inventory
# -------------------------
class BloodInventory(models.Model):
    blood_group = models.CharField(max_length=3)
    quantity = models.IntegerField()
    expiry_date = models.DateField()
    location = models.CharField(max_length=100)
    camp_name = models.CharField(max_length=100, blank=True, null=True)  
    threshold = models.IntegerField(default=5)

    def __str__(self):
        return f"{self.blood_group} - {self.location} ({self.quantity})"



class StockTransfer(models.Model):
    blood_group = models.CharField(max_length=3)
    units = models.IntegerField()
    from_location = models.CharField(max_length=100)
    to_location = models.CharField(max_length=100)
    from_camp = models.CharField(max_length=100, blank=True, null=True)
    to_camp = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=20,
        choices=[('pending','Pending'),('completed','Completed')],
        default='completed'
    )


# -------------------------
# Donation Camp
# -------------------------
class DonationCamp(models.Model):
    name = models.CharField(max_length=100)
    date = models.DateField()
    location = models.CharField(max_length=100)
    organizer = models.ForeignKey(User, on_delete=models.CASCADE)
    participants = models.ManyToManyField(Donor, blank=True)

    def __str__(self):
        return f"{self.name} - {self.date}"


# -------------------------
# Donation Schedule (History)
# -------------------------
class DonationSchedule(models.Model):
    donor = models.ForeignKey(Donor, on_delete=models.CASCADE, related_name="donations")
    camp = models.ForeignKey(DonationCamp, on_delete=models.CASCADE, null=True, blank=True)
    location = models.CharField(max_length=255, blank=True, null=True)
    date = models.DateField(default=timezone.now)
    quantity = models.IntegerField(default=1)   
    status = models.CharField(
        max_length=20,
        choices=[
            ('scheduled', 'Scheduled'),
            ('completed', 'Completed'),
            ('cancelled', 'Cancelled'),
        ],
        default='scheduled'
    )

    def __str__(self):
        return f"{self.donor.name} - {self.date} ({self.status})"


# -------------------------
# Hospital Model
# -------------------------

class Hospital(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="hospital_profile")
    name = models.CharField(max_length=255)
    location = models.CharField(max_length=255, default="Unknown")  
    contact = models.CharField(max_length=15, default="0000000000") 
    approved = models.BooleanField(default=False)

    def __str__(self):
        return self.name


class Patient(models.Model):
    hospital = models.ForeignKey(Hospital, on_delete=models.CASCADE, related_name="patients")
    name = models.CharField(max_length=255)
    age = models.IntegerField()
    blood_group = models.CharField(max_length=5)
    phone = models.CharField(max_length=15, default="")  
    transfusion_date = models.DateField(auto_now_add=True)
    units_used = models.IntegerField(default=1)  
    notes = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.name} ({self.blood_group})"



class BloodSupply(models.Model):
    hospital = models.ForeignKey("Hospital", on_delete=models.CASCADE, related_name="blood_supplies")
    blood_group = models.CharField(max_length=5)
    received_units = models.IntegerField(default=0)
    used_units = models.IntegerField(default=0)

    source = models.CharField(max_length=50, default="Admin")  
    date_received = models.DateField(default=timezone.localdate)  
    expiry_date = models.DateField(blank=True, null=True)  
    storage_location = models.CharField(max_length=100, default="Main Storage")
    status = models.CharField(
        max_length=20,
        choices=[("available", "Available"), ("reserved", "Reserved"), ("expired", "Expired"), ("used", "Used")],
        default="available"
    )

    def save(self, *args, **kwargs):
       
        if not self.expiry_date:
            self.expiry_date = self.date_received + timedelta(days=42)
        super().save(*args, **kwargs)

        
        inventory, created = Inventory.objects.get_or_create(
            hospital=self.hospital,
            blood_group=self.blood_group
        )
        inventory.update_units_from_supply()

    def available_units(self):
        return self.received_units - self.used_units

    def __str__(self):
        return f"{self.hospital.name} - {self.blood_group} ({self.available_units()} units)"



class EmergencyRequest(models.Model):
    from_hospital = models.ForeignKey(Hospital, on_delete=models.CASCADE, related_name="emergency_sent")
    to_hospital = models.ForeignKey(Hospital, on_delete=models.CASCADE, related_name="emergency_received")
    blood_group = models.CharField(max_length=5)
    units_requested = models.IntegerField()
    status = models.CharField(
        max_length=20,
        choices=[("pending", "Pending"), ("approved", "Approved"), ("rejected", "Rejected"), ("fulfilled", "Fulfilled")],  
        default="pending"
    )
    created_at = models.DateTimeField(auto_now_add=True)

   
    fulfilled_at = models.DateTimeField(null=True, blank=True)   
    fulfilled_by = models.ForeignKey(                          
        Hospital,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="fulfilled_emergencies"
    )

    def __str__(self):
        return f"Request {self.units_requested} {self.blood_group} from {self.from_hospital} → {self.to_hospital}"



class Inventory(models.Model):
    hospital = models.ForeignKey("Hospital", on_delete=models.CASCADE)
    blood_group = models.CharField(max_length=5)
    units = models.IntegerField(default=0)

    def update_units_from_supply(self):
        
        total_units = BloodSupply.objects.filter(
            hospital=self.hospital,
            blood_group=self.blood_group
        ).aggregate(
            total=models.Sum(models.F('received_units') - models.F('used_units'))
        )['total'] or 0

        self.units = total_units
        self.save()

    def __str__(self):
        return f"{self.hospital.name} - {self.blood_group}: {self.units} units"


class HospitalRequest(models.Model):
    hospital = models.ForeignKey(Hospital, on_delete=models.CASCADE)
    blood_group = models.CharField(max_length=5)
    units_requested = models.PositiveIntegerField()
    urgency = models.CharField(
        max_length=20, 
        choices=[("normal", "Normal"), ("urgent", "Urgent")], 
        default="normal"
    )
    status = models.CharField(
        max_length=20,
        choices=[("pending", "Pending"), ("priority", "Priority"), ("approved", "Approved"), ("rejected", "Rejected"), ("fulfilled", "Fulfilled")],
        default="pending"
    )
    units_sent = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.hospital.name} - {self.blood_group} ({self.units_requested})"
