from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from firebase_admin import firestore


class Command(BaseCommand):
    help = 'Sync Firestore users into Django CustomUser records'

    def handle(self, *args, **options):
        User = get_user_model()
        db = firestore.client()

        created_count = 0
        updated_count = 0

        for doc in db.collection('users').stream():
            data = doc.to_dict() or {}
            uid = doc.id
            email = data.get('email', '')
            role = data.get('role', 'customer')

            user, created = User.objects.get_or_create(
                firebase_uid=uid,
                defaults={
                    'username': uid,
                    'email': email,
                    'role': role,
                },
            )

            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f'Created: {email or uid}'))
                continue

            changed = False
            if email and user.email != email:
                user.email = email
                changed = True
            if role and user.role != role:
                user.role = role
                changed = True
            if not user.username:
                user.username = uid
                changed = True

            if changed:
                user.save(update_fields=['email', 'role', 'username'])
                updated_count += 1
                self.stdout.write(self.style.WARNING(f'Updated: {email or uid}'))
            else:
                self.stdout.write(f'Unchanged: {email or uid}')

        total = User.objects.filter(firebase_uid__isnull=False).count()
        self.stdout.write(
            self.style.SUCCESS(
                f'Done. Created {created_count}, updated {updated_count}. '
                f'{total} Firebase-linked users in Django.'
            )
        )
