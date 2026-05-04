package com.constructora.appointment.service;

import com.constructora.appointment.entity.Appointment;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.time.format.DateTimeFormatter;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:no-reply@luxebuild.com}")
    private String fromEmail;

    @Value("${admin.email:villanuevachiclote@gmail.com}")
    private String adminEmail;

    @Value("${company.name:LuxeBuild}")
    private String companyName;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendAppointmentConfirmation(Appointment appointment) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(appointment.getClientEmail());
            helper.setSubject("Confirmación de Visita - " + companyName);

            String htmlContent = buildClientConfirmationHtml(appointment);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            logger.info("Confirmation email sent to client: {}", appointment.getClientEmail());
        } catch (MessagingException e) {
            logger.error("Failed to send confirmation email to client: {}", e.getMessage());
        }
    }

    public void sendAdminAlert(Appointment appointment) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(adminEmail);
            message.setSubject("Nueva Cita Programada - " + companyName);
            message.setText(buildAdminAlertText(appointment));

            mailSender.send(message);
            logger.info("Alert email sent to admin: {}", adminEmail);
        } catch (Exception e) {
            logger.error("Failed to send admin alert email: {}", e.getMessage());
        }
    }

    private String buildClientConfirmationHtml(Appointment appointment) {
        String dateStr = appointment.getAppointmentDate().format(DATE_FORMATTER);
        String timeStr = appointment.getStartTime().format(TIME_FORMATTER);
        String endTimeStr = appointment.getEndTime().format(TIME_FORMATTER);

        return String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #1a1a2e 0%%, #16213e 100%%); padding: 30px; text-align: center; }
                    .header h1 { color: #e63946; margin: 0; }
                    .content { background: #f8f9fa; padding: 30px; }
                    .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                    .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>%s</h1>
                    </div>
                    <div class="content">
                        <h2>¡Su visita ha sido confirmada!</h2>
                        <p>Estimado/a %s,</p>
                        <p>Le confirmamos que su visita ha sido programada exitosamente. A continuación los detalles:</p>

                        <div class="details">
                            <div class="detail-row">
                                <strong>Fecha:</strong>
                                <span>%s</span>
                            </div>
                            <div class="detail-row">
                                <strong>Hora:</strong>
                                <span>%s - %s</span>
                            </div>
                            <div class="detail-row">
                                <strong>Duración:</strong>
                                <span>%d minutos</span>
                            </div>
                        </div>

                        <p>Nos pondremos en contacto con usted para confirmar los detalles adicionales.</p>
                        <p>Si necesita modificar o cancelar su cita, por favor contáctenos.</p>
                    </div>
                    <div class="footer">
                        <p>© %s %s. Todos los derechos reservados.</p>
                        <p>Este es un correo automático, por favor no responda.</p>
                    </div>
                </div>
            </body>
            </html>
            """,
            companyName,
            appointment.getClientName(),
            dateStr,
            timeStr,
            endTimeStr,
            appointment.getDurationInMinutes(),
            java.time.Year.now().getValue(),
            companyName
        );
    }

    private String buildAdminAlertText(Appointment appointment) {
        String dateStr = appointment.getAppointmentDate().format(DATE_FORMATTER);
        String timeStr = appointment.getStartTime().format(TIME_FORMATTER);

        return String.format("""
            NUEVA CITA PROGRAMADA
            =====================

            Cliente: %s
            Email: %s
            Teléfono: %s

            Detalles de la Cita:
            - Fecha: %s
            - Hora: %s
            - Duración: %d minutos

            Fecha de registro: %s

            ---
            Este es un mensaje automático del sistema de %s.
            """,
            appointment.getClientName(),
            appointment.getClientEmail(),
            appointment.getPhoneNumber(),
            dateStr,
            timeStr,
            appointment.getDurationInMinutes(),
            appointment.getCreatedAt().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")),
            companyName
        );
    }
}
