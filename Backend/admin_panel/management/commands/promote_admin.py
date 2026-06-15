from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = 'Promote a user to admin and optionally set a Django password for JWT login'

    def add_arguments(self, parser):
        parser.add_argument('email', type=str)
        parser.add_argument('--password', type=str, default='admin123')

    def handle(self, *args, **options):
        email = options['email']
        password = options['password']

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            self.stderr.write(self.style.ERROR(f'User with email {email} not found. Sign up first.'))
            return

        user.role = 'admin'
        user.is_staff = True
        user.set_password(password)
        user.save()

        self.stdout.write(self.style.SUCCESS(
            f'Promoted {email} to admin. JWT login password set to: {password}'
        ))
