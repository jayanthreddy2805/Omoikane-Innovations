package com.omoikane.api.email;
import com.omoikane.api.contact.ContactSubmissionRepository;
import com.omoikane.api.careers.CareerApplicationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;
/**
 * Scheduled email outbox worker. Always registered as a bean so AOT/native images
 * honour {@code app.email.worker-enabled} dynamically at runtime.
 */
@Component
@EnableScheduling
public class EmailDeliveryWorker {
    private static final Logger log=LoggerFactory.getLogger(EmailDeliveryWorker.class);
    private final EmailOutbox outbox;
    private final ResendEmailService email;
    private final ContactSubmissionRepository contacts;
    private final CareerApplicationRepository careers;
    private final boolean workerEnabled;
    public EmailDeliveryWorker(EmailOutbox outbox,ResendEmailService email,ContactSubmissionRepository contacts,CareerApplicationRepository careers){this(outbox,email,contacts,careers,true);}
    @Autowired
    public EmailDeliveryWorker(EmailOutbox outbox,ResendEmailService email,ContactSubmissionRepository contacts,CareerApplicationRepository careers,@Value("${app.email.worker-enabled:true}") boolean workerEnabled){this.outbox=outbox;this.email=email;this.contacts=contacts;this.careers=careers;this.workerEnabled=workerEnabled;}
    @Scheduled(fixedDelayString="${app.email.poll-ms:5000}",initialDelayString="${app.email.initial-delay-ms:10000}")
    public void poll(){
        if(!workerEnabled || !email.isConfigured())return; // Retain pending jobs until enabled and configured.
        for(int i=0;i<4;i++){
            EmailDeliveryJob job=outbox.claim();if(job==null)return;
            try {outbox.finish(job,deliver(job)?"SENT":"SKIPPED",false);}
            catch(EmailDeliveryException exception){outbox.finish(job,"FAILED",true);log.warn("Email delivery deferred [jobId={}]",job.getId());}
            catch(Exception exception){outbox.finish(job,"FAILED",true);log.error("Email delivery failed [jobId={}, type={}]",job.getId(),exception.getClass().getSimpleName());}
        }
    }
    boolean deliver(EmailDeliveryJob job){
        if(job.getKind().startsWith("CONTACT_")){
            var found=contacts.findById(job.getSubmissionId());if(found.isEmpty())return false;
            var contact=found.get();
            if("CONTACT_CONFIRMATION".equals(job.getKind())){
                boolean sent=email.sendConfirmation(contact);
                if(sent){contact.setEmailSent(true);contacts.save(contact);}
                return sent;
            }
            return email.sendAdminContactAlert(contact);
        }
        var found=careers.findById(job.getSubmissionId());if(found.isEmpty())return false;
        return "CAREER_CONFIRMATION".equals(job.getKind())?email.sendCareerConfirmation(found.get()):email.sendAdminCareerAlert(found.get());
    }
}
