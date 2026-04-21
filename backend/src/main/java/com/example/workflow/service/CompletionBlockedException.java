package com.example.workflow.service;

/** Task を DONE にできない（Ticket 未完了 or Evidence 未登録） */
public class CompletionBlockedException extends RuntimeException {

    public CompletionBlockedException(String message) {
        super(message);
    }
}
