"""
AFTER AI - مثال على استخدام النظام
"""

import sys
import os
import json

# إضافة المسار الرئيسي
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core import AfterAI

def print_section(title: str):
    """طباعة قسم"""
    print("\n" + "=" * 60)
    print(f"  {title}")
    print("=" * 60)

def main():
    print("🧠 AFTER AI - النظام الذكي لمحاكاة الذات والزمن")
    print("=" * 60)
    
    # 1. إنشاء النظام
    print("\n📌 تهيئة النظام...")
    ai = AfterAI(data_path="./data")
    print("✅ تم تهيئة النظام")
    
    # 2. إجابات المستخدم
    print_section("📝 إجابات المستخدم")
    
    answers = [
        {
            "question": "ماذا يعني لك النجاح في الحياة؟",
            "answer": "النجاح بالنسبة لي هو تحقيق التوازن بين العمل والعائلة، والشعور بالرضا الداخلي، وترك أثر إيجابي في حياة الآخرين."
        },
        {
            "question": "ما هي أعمق مخاوفك؟",
            "answer": "أخاف من الفشل في تحقيق أهدافي، وأخاف من خيبة الأمل، وأخاف أن يمر الوقت دون أن أترك بصمة في هذه الحياة."
        },
        {
            "question": "ما هي أهدافك في السنوات القادمة؟",
            "answer": "أريد تطوير مهاراتي المهنية، وبناء علاقات قوية مع عائلتي، والسفر إلى أماكن جديدة، وتعلم لغات جديدة."
        },
        {
            "question": "صف لحظة غيرت نظرتك للحياة",
            "answer": "عندما سافرت وحدي لأول مرة، وتعلمت الاعتماد على نفسي، واكتشفت قدراتي الحقيقية، وأدركت أن الحياة مليئة بالفرص."
        },
        {
            "question": "ما هي القيم التي لا تتنازل عنها؟",
            "answer": "الصدق والأمانة والاستقلالية والعدالة، هذه القيم تحدد هويتي وتشكل قراري."
        },
        {
            "question": "كيف تصف علاقتك بالآخرين؟",
            "answer": "أنا شخص اجتماعي، أحب بناء علاقات عميقة ومستدامة، وأقدر الصداقة والولاء."
        },
        {
            "question": "ما هو الشيء الذي تتمنى تغييره في حياتك؟",
            "answer": "أتمنى أن أكون أكثر جرأة في اتخاذ القرارات، وألا أخاف من المجازفة."
        }
    ]
    
    # عرض الإجابات
    for i, ans in enumerate(answers, 1):
        print(f"\n{i}. {ans['question']}")
        print(f"   ➜ {ans['answer']}")
    
    # 3. إنشاء الملف الشخصي
    print_section("👤 إنشاء الملف الشخصي")
    profile = ai.create_user_profile(answers)
    
    print(f"\n✅ تم إنشاء الملف الشخصي للمستخدم: {profile['id']}")
    print(f"\n📊 ملخص الشخصية:")
    print(f"   {profile['summary']}")
    
    # 4. عرض تفاصيل الملف الشخصي
    print_section("💎 القيم الأساسية")
    for value in profile.get('values', []):
        print(f"   • {value['name']} (أهمية: {value['importance']:.2f})")
    
    print_section("😰 المخاوف")
    for fear in profile.get('fears', []):
        print(f"   • {fear['name']} (شدة: {fear['intensity']:.2f})")
    
    print_section("🎯 الأهداف")
    for goal in profile.get('goals', []):
        print(f"   • {goal['description']}")
        if goal.get('category'):
            print(f"     └─ التصنيف: {goal['category']}")
    
    print_section("🧬 سمات الشخصية")
    personality = profile.get('personality', {})
    for trait, value in personality.items():
        bar = "█" * int(value * 20)
        print(f"   • {trait}: {bar} {value:.2f}")
    
    # 5. توليد المسارات
    print_section("🔮 توليد المسارات المستقبلية")
    paths = ai.generate_paths()
    
    for path_key, path_data in paths.items():
        if path_key == 'metadata':
            continue
        print(f"\n🌟 {path_data['name']}")
        print(f"   📝 {path_data['description']}")
        print(f"   📊 الاحتمالية: {path_data.get('probability', 0):.1%}")
        print(f"   📅 عدد الأحداث: {path_data.get('total_events', 0)}")
        
        # عرض الأحداث الرئيسية
        key_events = path_data.get('key_events', [])[:3]
        if key_events:
            print("   📌 أهم الأحداث:")
            for event in key_events:
                if event['events']:
                    print(f"      • السنة {event['year']}: {', '.join(event['events'][:2])}")
    
    # 6. لقاء المستقبل
    print_section("💬 لقاء مع الذات المستقبلية")
    
    print("\nاختر مساراً للقاء مع الذات المستقبلية:")
    print("1. مسار الاستمرارية (current)")
    print("2. مسار الإنجاز (optimistic)")
    print("3. مسار التحدي (challenging)")
    print("4. مسار التحول (unexpected)")
    print("5. مسارك المختار (chosen)")
    
    # اختيار المسار المفضل
    chosen_path = "optimistic"  # يمكنك تغييره
    
    print(f"\n🔮 جاري لقاء الذات المستقبلية على مسار: {chosen_path}")
    dialogue = ai.meet_future_self(path=chosen_path)
    
    # عرض الحوار
    print(f"\n🗣️ حوار مع الذات المستقبلية (عمر {dialogue.get('meta', {}).get('future_age', 'غير معروف')} سنة):")
    print("-" * 50)
    
    for message in dialogue.get('conversation', [])[:8]:
        speaker = "    أنت" if message['speaker'] == 'present_self' else "    🔮 المستقبل"
        print(f"{speaker}: {message['text']}")
    
    # 7. الدروس المستخلصة
    print_section("📚 الدروس المستخلصة")
    for lesson in dialogue.get('lessons', []):
        print(f"   ✨ {lesson}")
    
    # 8. طقوس العودة
    print_section("🔄 طقوس العودة")
    ritual = ai.return_ritual()
    
    print("\n📌 الدروس العميقة:")
    for lesson in ritual.get('lessons', []):
        print(f"   • {lesson.get('lesson', '')}")
        if lesson.get('action'):
            print(f"     └─ الإجراء: {lesson['action']}")
    
    print("\n📝 الخطوات العملية:")
    for step in ritual.get('action_steps', []):
        print(f"   {step}")
    
    print(f"\n🔮 تعويذتك الشخصية:")
    print(f"   \"{ritual.get('mantra', 'أنا أتطور كل يوم')}\"")
    
    print("\n🌅 الممارسة اليومية:")
    print(f"   {ritual.get('daily_practice', 'خصص وقتاً للتأمل')}")
    
    print("\n📅 التأمل الأسبوعي:")
    print(f"   {ritual.get('weekly_reflection', 'راجع أسبوعك')}")
    
    print_section("✅ اكتملت الرحلة!")
    
    # 9. إظهار مكان حفظ البيانات
    print("\n📂 تم حفظ جميع البيانات في مجلد: ./data/")
    print("   - الملف الشخصي: data/profiles/")
    print("   - المسارات: data/paths/")
    print("   - المحادثات: data/conversations/")
    print("   - الطقوس: data/rituals/")
    
    print("\n🎉 شكراً لتجربة AFTER AI!")

if __name__ == "__main__":
    main()