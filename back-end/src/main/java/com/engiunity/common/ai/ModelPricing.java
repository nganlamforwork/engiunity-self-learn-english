package com.engiunity.common.ai;

public class ModelPricing {
    private final double inputCostPerMillion; // USD
    private final double outputCostPerMillion; // USD

    public ModelPricing(double inputCostPerMillion, double outputCostPerMillion) {
        this.inputCostPerMillion = inputCostPerMillion;
        this.outputCostPerMillion = outputCostPerMillion;
    }

    public double getInputCostPerMillion() {
        return inputCostPerMillion;
    }

    public double getOutputCostPerMillion() {
        return outputCostPerMillion;
    }
}
