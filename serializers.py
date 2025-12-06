# # backend/app/serializers.py
# #----------> to check the version of django-> pip list django<---------------
# from rest_framework import serializers
# from django.contrib.auth.models import User
# from .models import Income, Expense_tbl, Category, UserProfile
# from django.db.models import Sum, Count
# from django.db.models.functions import Coalesce
# from django.db.models import DecimalField  

# class RegisterSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = User
#         fields = ('username', 'email', 'password')
#         extra_kwargs = {'password': {'write_only': True}}

#     def create(self, validated_data):
#         user = User.objects.create_user(
#             username=validated_data['username'],
#             email=validated_data['email'],
#             password=validated_data['password']
#         )
#         return user

# class IncomeSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Income
#         fields = ['id', 'amount', 'source', 'date']

# class ExpenseTblSerializer(serializers.ModelSerializer):

#     category_id = serializers.IntegerField(source='cid.id', read_only=True)
#     category_name = serializers.CharField(source='cid.name', read_only=True)
    
#     cid = serializers.IntegerField(write_only=True)

#     class Meta:
#         model = Expense_tbl
#         fields = ['id', 'amount', 'cid', 'category_id', 'category_name', 'date', 'note']

#     def get_categories_for_dropdown(self):
#         """Helper method to get categories for dropdown"""
#         categories = Category.objects.all().order_by('name')
#         return CategorySerializer(categories, many=True, context=self.context).data
    
#     def create(self, validated_data):
#         """CRITICAL FIX: Properly create and RETURN instance"""
#         print("🛠️ Creating expense with validated_data:", validated_data)
        
#         # Category handling (ID only - from frontend dropdown)
#         category_id = validated_data.pop('cid', None)
#         user = self.context['request'].user
        
#         if category_id:
#             try:
#                 # ✅ Get category by ID (frontend sends category ID as number)
#                 category = Category.objects.get(id=category_id)
#                 print(f"✅ Found category: {category.name} (ID: {category_id})")
#             except Category.DoesNotExist:
#                 raise serializers.ValidationError(f"Category with ID '{category_id}' not found")
#         else:
#             # Default category
#             category, _ = Category.objects.get_or_create(
#                 name="Other",
#                 defaults={'description': 'Miscellaneous expenses'}
#             )
#             print(f"✅ Using default category: {category.name}")
        
#         # ✅ Create and RETURN the instance
#         validated_data['cid'] = category
#         validated_data['user'] = user
        
#         expense = Expense_tbl.objects.create(**validated_data)
#         print(f"✅ Expense created: ID {expense.id}")
#         return expense  # ✅ CRITICAL: RETURN THE INSTANCE

#     def update(self, instance, validated_data):
#         """✅ FIXED: Update method also handles category ID"""
#         print("🛠️ Updating expense with validated_data:", validated_data)
        
#         if 'cid' in validated_data:
#             category_id = validated_data.pop('cid')
#             try:
#                 category = Category.objects.get(id=category_id)
#                 instance.cid = category
#                 print(f"✅ Updated category to: {category.name}")
#             except Category.DoesNotExist:
#                 raise serializers.ValidationError(f"Category with ID '{category_id}' not found")
        
#         for attr, value in validated_data.items():
#             setattr(instance, attr, value)
#         instance.save()
#         print(f"✅ Expense updated: ID {instance.id}")
#         return instance

# class CategorySerializer(serializers.ModelSerializer):
#     total_expense = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
#     transaction_count = serializers.SerializerMethodField()
#     spent_percentage = serializers.SerializerMethodField()
#     remaining_budget = serializers.SerializerMethodField()

#     class Meta:
#         model = Category
#         fields = [
#             'id', 'name', 'description', 'budget', 'total_expense',
#             'transaction_count', 'spent_percentage', 'remaining_budget'
#         ]

#     def get_transaction_count(self, obj):
#         user = self.context['request'].user
#         return Expense_tbl.objects.filter(user=user, cid=obj).count()

#     def get_spent_percentage(self, obj):
#         if obj.budget and obj.budget > 0:
#             return round((obj.total_expense / obj.budget) * 100, 2)
#         return 0.0

#     def get_remaining_budget(self, obj):
#         if obj.budget:
#             return round(obj.budget - obj.total_expense, 2)
#         return 0.0
    
# class CategoryCreateSerializer(serializers.ModelSerializer):
#     """Serializer for creating categories - simpler validation"""
#     class Meta:
#         model = Category
#         fields = ['name', 'description']
    
#     def validate_name(self, value):
#         # Check if name already exists (case-insensitive)
#         if Category.objects.filter(name__iexact=value).exists():
#             raise serializers.ValidationError("Category with this name already exists.")
#         return value
    
# class CategoryBudgetUpdateSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Category
#         fields = ['budget']



# class UserProfileSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = UserProfile
#         fields = ['fixed_expenses', 'savings_target_percent']




# backend/app_new/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Income, Expense_tbl, Category, BudgetCategoryMonth, UserProfile
from django.db.models import Sum
from django.utils import timezone
from decimal import Decimal


class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('username', 'email', 'password')
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class IncomeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Income
        fields = ['id', 'amount', 'source', 'date']


class ExpenseTblSerializer(serializers.ModelSerializer):
    category_id = serializers.IntegerField(source='cid.id', read_only=True)
    category_name = serializers.CharField(source='cid.name', read_only=True)
    cid = serializers.IntegerField(write_only=True)

    class Meta:
        model = Expense_tbl
        fields = ['id', 'amount', 'cid', 'category_id', 'category_name', 'date', 'note']

    def create(self, validated_data):
        category_id = validated_data.pop('cid')
        user = self.context['request'].user
        category = Category.objects.get(id=category_id)
        expense = Expense_tbl.objects.create(user=user, cid=category, **validated_data)
        return expense

    def update(self, instance, validated_data):
        if 'cid' in validated_data:
            category_id = validated_data.pop('cid')
            instance.cid = Category.objects.get(id=category_id)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


# THIS IS THE ONE YOU NEED — DO NOT DELETE
# backend/app_new/serializers.py

class CategoryWithMonthlyBudgetSerializer(serializers.ModelSerializer):
    budget = serializers.SerializerMethodField()
    spent = serializers.SerializerMethodField()
    remaining = serializers.SerializerMethodField()
    transaction_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id', 'name', 'description',
            'total_expense', 'budget', 'spent', 'remaining', 'transaction_count'
        ]

    def get_budget(self, obj):
       user = self.context['request'].user
       year = self.context.get('selected_year', timezone.now().year)
       month = self.context.get('selected_month', timezone.now().month)
       try:
          budget_obj = BudgetCategoryMonth.objects.get(
            uid=user, category=obj, year=year, month=month
          )
          return float(budget_obj.amount)
       except BudgetCategoryMonth.DoesNotExist:
         return 0.0

    def get_spent(self, obj):
      user = self.context['request'].user
      year = self.context.get('selected_year', timezone.now().year)
      month = self.context.get('selected_month', timezone.now().month)
      total = Expense_tbl.objects.filter(
        user=user, cid=obj,
        date__year=year, date__month=month
      ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
      return float(total)

    def get_remaining(self, obj):
        return self.get_budget(obj) - self.get_spent(obj)

    def get_transaction_count(self, obj):
        user = self.context['request'].user
        today = timezone.now()
        return Expense_tbl.objects.filter(
            user=user,
            cid=obj,
            date__year=today.year,
            date__month=today.month
        ).count()


class CategoryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['name', 'description']

    def validate_name(self, value):
        if Category.objects.filter(name__iexact=value).exists():
            raise serializers.ValidationError("Category with this name already exists.")
        return value


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['fixed_expenses', 'savings_target_percent']