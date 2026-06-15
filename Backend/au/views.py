# views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from firebase_admin import auth as firebase_auth
from django.contrib.auth import get_user_model
from admin_panel.utils import log_activity

User = get_user_model()


class FirebaseTokenVerifyView(APIView):
    def post(self, request):
        token = request.data.get('firebase_token')
        if not token:
            return Response({'error': 'Token missing'}, status=400)

        try:
            decoded_token = firebase_auth.verify_id_token(token)
            uid = decoded_token['uid']
            email = decoded_token.get('email', '')

            user, created = User.objects.get_or_create(firebase_uid=uid, defaults={
                'email': email,
                'role': 'customer',
                'username': uid,
            })

            if not created and email and user.email != email:
                user.email = email
                user.save(update_fields=['email'])

            if created:
                log_activity(request, 'USER_SIGNUP', f'New user signed up: {email or uid}', user=user)
            else:
                log_activity(request, 'USER_LOGIN', f'User logged in: {user.email or uid}', user=user)

            return Response({
                'message': 'Token is valid',
                'uid': uid,
                'email': user.email,
                'role': user.role,
                'created': created,
            })

        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_401_UNAUTHORIZED)
