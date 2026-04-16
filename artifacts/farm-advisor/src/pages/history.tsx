import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";

export default function History() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold tracking-tight">History</h1>
          <p className="text-muted-foreground mt-2">
            View your past soil tests and recommendations.
          </p>
        </div>
        
        <Card className="border-dashed bg-muted/30">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="bg-muted p-4 rounded-full mb-4">
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
            <CardTitle className="text-xl mb-2">Coming Soon</CardTitle>
            <CardDescription className="max-w-sm">
              We're building the ability to save and track your soil health over time. 
              Check back soon to access your full recommendation history.
            </CardDescription>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
