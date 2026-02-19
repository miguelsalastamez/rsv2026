from reportlab.lib.pagesizes import LETTER
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
import io
from datetime import datetime

class PDFContractService:
    @staticmethod
    def generate_event_contract(event_data: dict) -> io.BytesIO:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=LETTER, 
                                rightMargin=72, leftMargin=72, 
                                topMargin=72, bottomMargin=18)
        
        styles = getSampleStyleSheet()
        # Custom Title Style
        styles.add(ParagraphStyle(name='ContractTitle', 
                                  fontSize=18, 
                                  textColor=colors.hexColor('#C0FF00'), 
                                  alignment=1, 
                                  spaceAfter=20, 
                                  fontName='Helvetica-Bold'))
        
        # Custom Section Header
        styles.add(ParagraphStyle(name='SectionHeader', 
                                  fontSize=12, 
                                  textColor=colors.white, 
                                  backColor=colors.black,
                                  alignment=0, 
                                  spaceBefore=10,
                                  spaceAfter=10, 
                                  leftIndent=5,
                                  fontName='Helvetica-Bold'))

        elements = []

        # Header / Logo Placeholder
        elements.append(Paragraph("RESERVAS.EVENTS", styles['ContractTitle']))
        elements.append(Paragraph(f"CONTRATO DE PRESTACIÓN DE SERVICIOS - FOLIO: {event_data.get('folio', 'TEMP-001')}", styles['Normal']))
        elements.append(Spacer(1, 0.2 * inch))

        # Client Info Section
        elements.append(Paragraph("DATOS DEL CLIENTE", styles['SectionHeader']))
        client_info = [
            [Paragraph(f"<b>Nombre:</b> {event_data.get('client_name')}", styles['Normal']), 
             Paragraph(f"<b>Email:</b> {event_data.get('client_email')}", styles['Normal'])],
            [Paragraph(f"<b>Teléfono:</b> {event_data.get('client_phone')}", styles['Normal']), ""]
        ]
        t1 = Table(client_info, colWidths=[3*inch, 3*inch])
        t1.setStyle(TableStyle([('ALIGN', (0,0), (-1,-1), 'LEFT'), ('VALIGN', (0,0), (-1,-1), 'TOP')]))
        elements.append(t1)

        # Event Details Section
        elements.append(Paragraph("DETALLES DEL EVENTO", styles['SectionHeader']))
        event_details = [
            ["Tipo de Evento:", event_data.get('event_type')],
            ["Fecha:", event_data.get('event_date')],
            ["Salón / Ubicación:", event_data.get('location')],
            ["Número de Invitados:", str(event_data.get('guests'))],
            ["Horario:", f"{event_data.get('start_time')} - {event_data.get('end_time')}"]
        ]
        t2 = Table(event_details, colWidths=[2*inch, 4*inch])
        t2.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (0,-1), colors.hexColor('#f4f4f4')),
            ('GRID', (0,0), (-1,-1), 0.5, colors.grey),
            ('PADDING', (0,0), (-1,-1), 6)
        ]))
        elements.append(t2)

        # Totals Section
        elements.append(Paragraph("RESUMEN FINANCIERO", styles['SectionHeader']))
        financials = [
            ["Precio de Lista:", f"${event_data.get('list_price', 0.0):,.2f}"],
            ["Descuentos:", f"-${event_data.get('discounts', 0.0):,.2f}"],
            ["<b>TOTAL NETO:</b>", f"<b>${event_data.get('total_price', 0.0):,.2f}</b>"]
        ]
        t3 = Table(financials, colWidths=[4*inch, 2*inch])
        t3.setStyle(TableStyle([('ALIGN', (1,0), (1,-1), 'RIGHT'), ('LINEABOVE', (0,2), (1,2), 1, colors.black)]))
        elements.append(t3)

        # Footer terms
        elements.append(Spacer(1, 0.5 * inch))
        elements.append(Paragraph("CLAUSULADO Y FIRMAS", styles['SectionHeader']))
        elements.append(Paragraph("Este documento es una cotización formal y se convierte en contrato vinculante tras el primer pago de anticipo (30%). Los precios están sujetos a cambios sin previo aviso antes de la firma.", styles['Normal']))

        # Build PDF
        doc.build(elements)
        buffer.seek(0)
        return buffer
