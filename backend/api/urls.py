from django.urls import path
from . import views

urlpatterns = [
    # ----------- Auth --------------
    path("register/", views.register, name="register"),
    path("login/", views.login, name="login"),

    # ---------------- Admin ------------
    path("admin/report/", views.admin_report, name="admin_report"),

    # ---------------- Donors ----------------
    path("donors/", views.donor_list, name="donor_list"),
    path("donors/<int:pk>/", views.donor_detail, name="donor_detail"),
    path("donors/create/", views.donor_create, name="donor_create"),
    path("donors/<int:pk>/update/", views.donor_update, name="donor_update"),
    path("donors/<int:pk>/delete/", views.donor_delete, name="donor_delete"),

    # ---- Donor Module (new features) ---
    # Donor features
    path("donors/check-eligibility/", views.donor_check_eligibility, name="donor_check_eligibility"),
    path("donors/schedule/", views.donor_schedule_donation, name="donor_schedule_donation"),
    path("donors/history/", views.donor_history, name="donor_history"),
    path("donors/rewards/", views.donor_rewards, name="donor_rewards"),
    path("donors/donation/<int:pk>/cancel/", views.donor_cancel_donation, name="donor_cancel_donation"),
    path("donors/<int:pk>/approve/", views.donor_approve, name="donor_approve"),
    path("donors/<int:pk>/reject/", views.donor_reject, name="donor_reject"),
                    # Donation completion → inventory update
    # path("donations/<int:pk>/complete/", views.mark_donation_completed, name="mark_donation_completed"),

    # -------- Blood Requests ------------
    path("bloodrequests/", views.bloodrequest_list, name="bloodrequest_list"),
    path("bloodrequests/create/", views.bloodrequest_create, name="bloodrequest_create"),
    path("bloodrequests/<int:pk>/update/", views.bloodrequest_update, name="bloodrequest_update"),
    path("bloodrequests/<int:pk>/delete/", views.bloodrequest_delete, name="bloodrequest_delete"),

    # ---------------- Request Module extra routes ---
    path("requests/my/", views.my_blood_requests, name="my_blood_requests"),

    # Admin actions
    path("requests/<int:pk>/approve/", views.bloodrequest_approve, name="bloodrequest_approve"),
    path("requests/<int:pk>/reject/", views.bloodrequest_reject, name="bloodrequest_reject"),
    path("requests/<int:pk>/priority/", views.bloodrequest_priority, name="bloodrequest_priority"),

    # Helpers
    path("requests/check/<str:blood_group>/", views.check_blood_availability, name="check_blood_availability"),
    path("requests/donors/<str:blood_group>/", views.compatible_donors, name="compatible_donors"),


    # ----- Blood Inventory ---------
    path("bloodinventory/", views.bloodinventory_list, name="bloodinventory_list"),
    path("bloodinventory/create/", views.bloodinventory_create, name="bloodinventory_create"),
    path("bloodinventory/<int:pk>/update/", views.bloodinventory_update, name="bloodinventory_update"),
    path("bloodinventory/<int:pk>/delete/", views.bloodinventory_delete, name="bloodinventory_delete"),

        # Inventory Enhancements
    path("inventory/expiry/", views.bloodinventory_expiry_alerts, name="bloodinventory_expiry_alerts"),
    path("inventory/lowstock/", views.bloodinventory_low_stock, name="bloodinventory_low_stock"),
    path("inventory/transfer/", views.stocktransfer_create, name="stocktransfer_create"),
    path("inventory/compatibility/<str:recipient_group>/", views.check_compatibility, name="check_compatibility"),


    # ---------------- Donation Camps 
    path("donationcamps/", views.donationcamp_list, name="donationcamp_list"),
    path("donationcamps/create/", views.donationcamp_create, name="donationcamp_create"),
    path("donationcamps/<int:pk>/update/", views.donationcamp_update, name="donationcamp_update"),
    path("donationcamps/<int:pk>/delete/", views.donationcamp_delete, name="donationcamp_delete"),

       # ----------- Hospitals -------------
    # path("hospitals/register/", views.hospital_register, name="hospital-register"),
    path("hospitals/<int:pk>/approve/", views.hospital_approve, name="hospital-approve"),
    path("hospitals/<int:pk>/reject/", views.hospital_reject, name="hospital-reject"),
    path("hospitals/profile/", views.hospital_profile, name="hospital-profile"),

    # Blood Supply (hospital side)
    path("hospitals/", views.hospital_list, name="hospital-list"),
    path("hospitals/<int:pk>/", views.hospital_detail, name="hospital-detail"),
    path("hospitals/supply/", views.blood_supply, name="hospital-blood-supply"),
    path("hospitals/supply/<int:pk>/use/", views.use_supply, name="hospital-use-supply"),
    path("hospitals/supply/<int:pk>/delete/", views.blood_supply_delete, name="hospital-blood-supply-delete"),
    path("hospitals/supply/<int:pk>/update/", views.blood_supply_update, name="hospital-blood-supply-update"),


    # Emergency Requests (hospital side)
    path("hospitals/emergency/", views.emergency_request, name="hospital-emergency-request"),
    path("hospitals/emergency/list/", views.emergency_requests_list, name="hospital-emergency-requests"),
    path("hospitals/emergency/<int:pk>/delete/", views.emergency_request_delete, name="hospital-emergency-delete"),
    path("hospitals/emergency/<int:pk>/approve/", views.emergency_request_approve, name="emergency-approve"),
    path("hospitals/emergency/<int:pk>/reject/", views.emergency_request_reject, name="emergency-reject"),
    path("hospitals/emergency/<int:pk>/admin-delete/", views.emergency_request_delete_admin, name="admin-emergency-delete"),
    path("hospitals/emergency/my/", views.my_emergency_requests, name="my-emergency-requests"),
    path("hospitals/emergency/fulfill/", views.fulfill_emergency_requests, name="fulfill-emergency-requests"),
    path("hospitals/emergency/<int:pk>/fulfill/", views.emergency_request_fulfill, name="emergency-fulfill"),

    #Inventory View (hospital side)
    path("hospitals/inventory/", views.inventory_list, name="hospital-inventory"),
    path("hospitals/inventory/<str:blood_group>/update/", views.inventory_update, name="hospital-inventory-update"),
    
    # Patient Records (hospital side)
    path("hospitals/patients/", views.patient_records, name="hospital-patients"),

    # ---------------------------
    # Admin Viewpoints
    # ---------------------------
    path("admin/hospitals/", views.admin_all_hospitals, name="admin-all-hospitals"),
    path("admin/blood-supplies/", views.admin_all_blood_supplies, name="admin-all-supplies"),
    path("admin/emergency-requests/", views.admin_all_emergency_requests, name="admin-all-emergency-requests"),
    path("admin/patients/", views.admin_all_patients, name="admin-all-patients"),


    # Hospital-only APIs
    path('hospitals/requests/', views.my_hospital_requests, name='hospitalrequest-list'),
    # path('hospitals/requests/create/', views.hospitalrequest_create, name='hospitalrequest-create'),
    path('hospitals/requests/<int:pk>/update/', views.hospitalrequest_update, name='hospitalrequest-update'),
    path('hospitals/requests/<int:pk>/delete/', views.hospitalrequest_delete, name='hospitalrequest-delete'),
    # path('hospitals/requests/all/', views.hospitalrequest_list, name='hospitalrequest-list'),
    path('hospitals/requests/<int:pk>/approve/', views.hospitalrequest_approve, name='hospitalrequest-approve'),
    path('hospitals/requests/<int:pk>/reject/', views.hospitalrequest_reject, name='hospitalrequest-reject'),
    path('hospitals/requests/priority/<int:pk>/', views.hospitalrequest_priority, name='hospitalrequest-priority'),
    path('hospitals/requests/availability/<str:blood_group>/', views.hospital_check_availability, name='hospital-check-availability'),
    path('hospitals/requests/donors/<str:blood_group>/', views.hospital_compatible_donors, name='hospital-compatible-donors'),
    # path("requests/<int:pk>/send/", views.send_units_to_hospital, name="send_units_to_hospital"),
    path("hospitals/requests/all/", views.hospitalrequest_list, name="hospitalrequest_list"),
    path("hospitals/requests/create/", views.hospitalrequest_create, name="hospitalrequest_create"),
    path("hospitals/requests/<int:pk>/send/", views.send_units_to_hospital, name="send_units_to_hospital"),

]
