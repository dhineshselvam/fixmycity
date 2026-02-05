# backend/civic_issues/management/commands/populate_categories.py

from django.core.management.base import BaseCommand
from civic_issues.models import Department, IssueCategory

class Command(BaseCommand):
    help = 'Populate the database with default departments and issue categories'

    def handle(self, *args, **options):
        self.stdout.write('Populating departments and categories...')

        # Create Departments
        departments_data = [
            ('Public Works', 'Road maintenance, streetlights, infrastructure', 'publicworks@city.gov'),
            ('Sanitation', 'Garbage collection, waste management', 'sanitation@city.gov'),
            ('Transportation', 'Traffic signals, road signs, public transport', 'transportation@city.gov'),
            ('Parks & Recreation', 'Parks, playgrounds, recreational facilities', 'parks@city.gov'),
            ('Electricity Board', 'Power supply, electrical infrastructure', 'electricity@city.gov'),
            ('Water & Drainage', 'Water supply, sewerage, drainage systems', 'water@city.gov'),
            ('Police Department', 'Public safety, law enforcement', 'police@city.gov'),
            ('Health Department', 'Public health, sanitation, medical facilities', 'health@city.gov'),
            ('Environmental Authority', 'Environmental protection, pollution control', 'environment@city.gov'),
            ('General Administration', 'Miscellaneous civic issues', 'admin@city.gov'),
        ]

        departments = {}
        for name, description, email in departments_data:
            dept, created = Department.objects.get_or_create(
                name=name,
                defaults={'description': description, 'contact_email': email}
            )
            departments[name] = dept
            if created:
                self.stdout.write(f'Created department: {name}')
            else:
                self.stdout.write(f'Department already exists: {name}')

        # Create Categories with Updated Color Scheme
        categories_data = [
            # Road Damage
            ('Potholes', 'high', 'Public Works', '#FF0000'),
            ('Road Cracks', 'medium', 'Public Works', '#FFA500'),
            ('Broken Road', 'high', 'Public Works', '#FF0000'),
            ('Road Construction Issues', 'medium', 'Public Works', '#FFA500'),
            ('Damaged Sidewalk', 'medium', 'Public Works', '#FFA500'),
            ('Road Flooding', 'high', 'Public Works', '#FF0000'),
            
            # Waste Management
            ('Garbage Overflow', 'medium', 'Sanitation', '#FFA500'),
            ('Uncollected Waste', 'medium', 'Sanitation', '#FFA500'),
            ('Illegal Dumping', 'medium', 'Sanitation', '#FFA500'),
            ('Broken Garbage Bin', 'low', 'Sanitation', '#ffcc00'),
            ('Littering', 'low', 'Sanitation', '#ffcc00'),
            ('Waste Collection Delay', 'medium', 'Sanitation', '#FFA500'),
            
            # Electricity Issues
            ('Power Outage', 'high', 'Electricity Board', '#FF0000'),
            ('Streetlight Not Working', 'medium', 'Electricity Board', '#FFA500'),
            ('Damaged Power Lines', 'high', 'Electricity Board', '#FF0000'),
            ('Transformer Issues', 'high', 'Electricity Board', '#FF0000'),
            ('Electrical Hazards', 'high', 'Electricity Board', '#FF0000'),
            ('Flickering Streetlights', 'low', 'Electricity Board', '#ffcc00'),
            
            # Drainage Problems
            ('Blocked Drain', 'medium', 'Water & Drainage', '#FFA500'),
            ('Sewage Overflow', 'high', 'Water & Drainage', '#FF0000'),
            ('Water Logging', 'high', 'Water & Drainage', '#FF0000'),
            ('Manholes Issues', 'medium', 'Water & Drainage', '#FFA500'),
            ('Drainage Construction Problems', 'medium', 'Water & Drainage', '#FFA500'),
            ('Stagnant Water', 'medium', 'Water & Drainage', '#FFA500'),
            
            # Road Safety
            ('Traffic Signal Malfunction', 'high', 'Transportation', '#FF0000'),
            ('Missing Road Signs', 'medium', 'Transportation', '#FFA500'),
            ('Dangerous Road Conditions', 'high', 'Transportation', '#FF0000'),
            ('Speed Breaker Issues', 'medium', 'Transportation', '#FFA500'),
            ('Pedestrian Safety Issues', 'medium', 'Transportation', '#FFA500'),
            ('Road Marking Issues', 'medium', 'Transportation', '#FFA500'),
            
            # Public Transport
            ('Bus Stop Issues', 'medium', 'Transportation', '#FFA500'),
            ('Public Transport Delays', 'medium', 'Transportation', '#FFA500'),
            ('Vehicle Breakdown', 'medium', 'Transportation', '#FFA500'),
            ('Transit Infrastructure Problems', 'medium', 'Transportation', '#FFA500'),
            ('Accessibility Issues', 'medium', 'Transportation', '#FFA500'),
            
            # Environmental Issues
            ('Air Pollution', 'medium', 'Environmental Authority', '#FFA500'),
            ('Noise Pollution', 'medium', 'Environmental Authority', '#FFA500'),
            ('Water Pollution', 'high', 'Environmental Authority', '#FF0000'),
            ('Tree Cutting Issues', 'medium', 'Environmental Authority', '#FFA500'),
            ('Environmental Violations', 'medium', 'Environmental Authority', '#FFA500'),
            ('Pest Control Issues', 'low', 'Environmental Authority', '#ffcc00'),
            
            # Public Safety
            ('Criminal Activity', 'high', 'Police Department', '#FF0000'),
            ('Public Disturbance', 'medium', 'Police Department', '#FFA500'),
            ('Unsafe Areas', 'high', 'Police Department', '#FF0000'),
            ('Security Concerns', 'medium', 'Police Department', '#FFA500'),
            ('Emergency Response Issues', 'high', 'Police Department', '#FF0000'),
            ('Traffic Violations', 'medium', 'Police Department', '#FFA500'),
            
            # Health / Sanitation
            ('Public Toilet Issues', 'medium', 'Health Department', '#FFA500'),
            ('Health Hazards', 'high', 'Health Department', '#FF0000'),
            ('Sanitation Problems', 'medium', 'Health Department', '#FFA500'),
            ('Medical Emergency Access', 'high', 'Health Department', '#FF0000'),
            ('Food Safety Issues', 'medium', 'Health Department', '#FFA500'),
            ('Public Health Violations', 'medium', 'Health Department', '#FFA500'),
            
            # Parks / Public Amenities
            ('Park Maintenance', 'low', 'Parks & Recreation', '#ffcc00'),
            ('Playground Issues', 'medium', 'Parks & Recreation', '#FFA500'),
            ('Public Bench Problems', 'low', 'Parks & Recreation', '#ffcc00'),
            ('Garden/Landscaping Issues', 'low', 'Parks & Recreation', '#ffcc00'),
            ('Sports Facility Problems', 'medium', 'Parks & Recreation', '#FFA500'),
            ('Public Amenity Damage', 'medium', 'Parks & Recreation', '#FFA500'),
            
            # Water Supply Issues
            ('No Water Supply', 'high', 'Water & Drainage', '#FF0000'),
            ('Low Water Pressure', 'medium', 'Water & Drainage', '#FFA500'),
            ('Water Quality Issues', 'high', 'Water & Drainage', '#FF0000'),
            ('Water Leakage', 'medium', 'Water & Drainage', '#FFA500'),
            ('Broken Water Pipe', 'high', 'Water & Drainage', '#FF0000'),
            
            # Other/Miscellaneous
            ('Building Violations', 'medium', 'General Administration', '#FFA500'),
            ('Noise Complaints', 'low', 'General Administration', '#ffcc00'),
            ('Public Property Damage', 'medium', 'General Administration', '#FFA500'),
            ('Civic Service Issues', 'medium', 'General Administration', '#FFA500'),
            ('Other Issues', 'low', 'General Administration', '#ffcc00'),
        ]

        for name, priority, dept_name, color in categories_data:
            category, created = IssueCategory.objects.get_or_create(
                name=name,
                defaults={
                    'priority_level': priority,
                    'department': departments[dept_name],
                    'color_code': color
                }
            )
            if created:
                self.stdout.write(f'Created category: {name}')

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully populated database with {Department.objects.count()} departments and {IssueCategory.objects.count()} categories'
            )
        )