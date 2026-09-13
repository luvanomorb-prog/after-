# backend/src/reports/pdf_generator.py
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def generate_report(user_data: Dict[str, Any], filename: str):
    """توليد تقرير PDF"""
    doc = SimpleDocTemplate(filename, pagesize=letter)
    styles = getSampleStyleSheet()
    
    # عنوان
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=30,
        alignment=1
    )
    
    story = []
    story.append(Paragraph("تقرير AFTER", title_style))
    story.append(Spacer(1, 12))
    
    # محتوى التقرير
    story.append(Paragraph("ملخص الشخصية", styles['Heading2']))
    story.append(Paragraph(f"الاسم: {user_data.get('name', 'غير معروف')}", styles['Normal']))
    
    return doc.build(story)