"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Sliders, Brain, Zap, Shield, GraduationCap } from "lucide-react"

export function PersonalizationPanel() {
  const [personality, setPersonality] = useState([65])
  const [automationLevel, setAutomationLevel] = useState([50])
  const [riskTolerance, setRiskTolerance] = useState([30])
  const [learningSpeed, setLearningSpeed] = useState([70])
  const [autoLearn, setAutoLearn] = useState(true)
  const [proactiveMode, setProactiveMode] = useState(false)

  return (
    <Card className="bg-card/80 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-primary" />
          Personalization
        </CardTitle>
        <CardDescription>Configure your AI agent behavior</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-secondary" />
            <div className="flex-1 flex items-center justify-between">
              <Label>Personality</Label>
              <span className="text-sm text-muted-foreground">
                {personality[0] < 33 ? "Conservative" : personality[0] < 66 ? "Balanced" : "Aggressive"}
              </span>
            </div>
          </div>
          <Slider value={personality} onValueChange={setPersonality} max={100} step={1} />
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-chart-4" />
            <div className="flex-1 flex items-center justify-between">
              <Label>Automation Level</Label>
              <span className="text-sm text-muted-foreground">{automationLevel[0]}%</span>
            </div>
          </div>
          <Slider value={automationLevel} onValueChange={setAutomationLevel} max={100} step={1} />
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-accent" />
            <div className="flex-1 flex items-center justify-between">
              <Label>Risk Tolerance</Label>
              <span className="text-sm text-muted-foreground">
                {riskTolerance[0] < 33 ? "Low" : riskTolerance[0] < 66 ? "Medium" : "High"}
              </span>
            </div>
          </div>
          <Slider value={riskTolerance} onValueChange={setRiskTolerance} max={100} step={1} />
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <div className="flex-1 flex items-center justify-between">
              <Label>Learning Speed</Label>
              <span className="text-sm text-muted-foreground">{learningSpeed[0]}%</span>
            </div>
          </div>
          <Slider value={learningSpeed} onValueChange={setLearningSpeed} max={100} step={1} />
        </div>

        <div className="pt-4 border-t border-border space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Auto-Learn Mode</p>
              <p className="text-xs text-muted-foreground">Learn from your actions automatically</p>
            </div>
            <Switch checked={autoLearn} onCheckedChange={setAutoLearn} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Proactive Suggestions</p>
              <p className="text-xs text-muted-foreground">Offer suggestions without asking</p>
            </div>
            <Switch checked={proactiveMode} onCheckedChange={setProactiveMode} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
