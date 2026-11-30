package com.omoikane.api.email;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
@Service
public class EmailOutbox {
    private static final List<String> ACTIVE_STATUSES = List.of("PENDING", "PROCESSING");
    private final EmailDeliveryJobRepository jobs;
    // Non-zero means an enqueue/retry committed or startup crash recovery has not drained yet.
    private final AtomicLong pendingEpoch = new AtomicLong(1L);
    public EmailOutbox(EmailDeliveryJobRepository jobs){this.jobs=jobs;}
    public boolean hasPendingWork(){return pendingEpoch.get() != 0L;}
    private void markPendingWork(){
        if(TransactionSynchronizationManager.isSynchronizationActive()){
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit(){
                    bumpEpoch();
                }
            });
            return;
        }
        bumpEpoch();
    }
    private void bumpEpoch(){
        pendingEpoch.updateAndGet(value -> value <= 0L || value == Long.MAX_VALUE ? 1L : value + 1L);
    }
    private void clearPendingIfDrained(long snapshot){
        if(snapshot != 0L && !jobs.existsByStatusIn(ACTIVE_STATUSES)){
            pendingEpoch.compareAndSet(snapshot, 0L);
        }
    }
    @Transactional(propagation=Propagation.MANDATORY)
    public void enqueueContact(Long id){jobs.saveAll(List.of(new EmailDeliveryJob("CONTACT_CONFIRMATION",id),new EmailDeliveryJob("CONTACT_ADMIN",id)));markPendingWork();}
    @Transactional(propagation=Propagation.MANDATORY)
    public void enqueueCareer(Long id){jobs.saveAll(List.of(new EmailDeliveryJob("CAREER_CONFIRMATION",id),new EmailDeliveryJob("CAREER_ADMIN",id)));markPendingWork();}
    @Transactional(propagation=Propagation.MANDATORY)
    public void enqueueSubscription(Long id){
        jobs.deleteByKindAndSubmissionId("SUBSCRIPTION_CONFIRMATION",id);
        jobs.flush();
        jobs.save(new EmailDeliveryJob("SUBSCRIPTION_CONFIRMATION",id));
        markPendingWork();
    }
    @Transactional(propagation=Propagation.REQUIRES_NEW)
    public EmailDeliveryJob claim(){
        long snapshot = pendingEpoch.get();
        var due=jobs.findDue(OffsetDateTime.now(),PageRequest.of(0,1));
        if(due.isEmpty()){
            clearPendingIfDrained(snapshot);
            return null;
        }
        var job=due.getFirst();
        if(job.getAttempts()>=4){
            job.finish("FAILED");
            jobs.saveAndFlush(job);
            clearPendingIfDrained(snapshot);
            return null;
        }
        job.claim();return jobs.saveAndFlush(job);
    }
    @Transactional(propagation=Propagation.REQUIRES_NEW)
    public void finish(EmailDeliveryJob claim,String status,boolean retryable){
        boolean retry=retryable && claim.getAttempts()<4;
        var next=retry?OffsetDateTime.now().plusSeconds(Math.min(300,5L << Math.min(claim.getAttempts(),5))):claim.getNextAttemptAt();
        jobs.finishClaim(claim.getId(),claim.getAttempts(),retry?"PENDING":status,next);
    }
    @Transactional
    public boolean retryFailedJob(Long jobId){
        return jobs.findById(jobId).map(job -> {
            if(!"FAILED".equals(job.getStatus())) return false;
            job.resetForManualRetry();
            jobs.save(job);
            markPendingWork();
            return true;
        }).orElse(false);
    }
}
