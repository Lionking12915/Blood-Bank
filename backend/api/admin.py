from django.contrib import admin

# Register your models here.
from .models import User, Donor, Hospital, BloodRequest, BloodInventory, DonationCamp, DonationSchedule, StockTransfer, Patient, BloodSupply, EmergencyRequest, Inventory

admin.site.register(User)
admin.site.register(Donor)
admin.site.register(Hospital)
admin.site.register(BloodRequest)
admin.site.register(BloodInventory)
admin.site.register(DonationCamp)
admin.site.register(DonationSchedule)
admin.site.register(StockTransfer)
admin.site.register(Patient)
admin.site.register(BloodSupply)
admin.site.register(EmergencyRequest)
admin.site.register(Inventory)