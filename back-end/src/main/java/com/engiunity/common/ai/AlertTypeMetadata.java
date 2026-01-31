package com.engiunity.common.ai;

public class AlertTypeMetadata {
    private final String description;
    private final AlertSeverity severity;
    private final String trigger;

    public AlertTypeMetadata(String description, AlertSeverity severity, String trigger) {
        this.description = description;
        this.severity = severity;
        this.trigger = trigger;
    }

    public String getDescription() {
        return description;
    }

    public AlertSeverity getSeverity() {
        return severity;
    }

    public String getTrigger() {
        return trigger;
    }
}
