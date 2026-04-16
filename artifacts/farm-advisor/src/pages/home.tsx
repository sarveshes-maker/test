import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navbar } from "@/components/layout/Navbar";
import { useGetRecommendation, useGetWeather, getGetWeatherQueryKey } from "@workspace/api-client-react";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { MapPin, Sprout, Droplets, ThermometerSun, Leaf, AlertCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formSchema = z.object({
  ph: z.coerce.number().min(0, "pH must be at least 0").max(14, "pH must be at most 14"),
  nitrogen: z.coerce.number().min(0, "Nitrogen must be at least 0").max(500, "Nitrogen must be at most 500"),
  phosphorus: z.coerce.number().min(0, "Phosphorus must be at least 0").max(500, "Phosphorus must be at most 500"),
  potassium: z.coerce.number().min(0, "Potassium must be at least 0").max(500, "Potassium must be at most 500"),
  moisture: z.coerce.number().min(0, "Moisture must be at least 0").max(100, "Moisture must be at most 100"),
  season: z.enum(["kharif", "rabi", "zaid"]),
  waterAvailability: z.enum(["irrigated", "rainfed", "limited"]),
  preferredCrop: z.string().optional(),
  language: z.string().min(1, "Please select a language"),
});

type FormValues = z.infer<typeof formSchema>;

const LANGUAGES = [
  "English", "Tamil", "Hindi", "Telugu", "Kannada", "Malayalam", "Bengali", "Marathi"
];

export default function Home() {
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Weather query
  const { data: weather, isLoading: weatherLoading } = useGetWeather(
    location ? { lat: location.lat, lon: location.lon } : { lat: 0, lon: 0 },
    { query: { enabled: !!location, queryKey: getGetWeatherQueryKey(location ? { lat: location.lat, lon: location.lon } : { lat: 0, lon: 0 }) } }
  );

  // Recommendation mutation
  const getRecommendation = useGetRecommendation();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ph: 6.5,
      nitrogen: 50,
      phosphorus: 50,
      potassium: 50,
      moisture: 30,
      season: "kharif",
      waterAvailability: "irrigated",
      preferredCrop: "",
      language: "English",
    },
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationError("Could not access location. Using default values or manual entry.");
        }
      );
    } else {
      setLocationError("Geolocation is not supported by this browser.");
    }
  }, []);

  const onSubmit = (data: FormValues) => {
    getRecommendation.mutate({
      data: {
        ...data,
        latitude: location?.lat,
        longitude: location?.lon,
        locationName: weather?.locationName,
        temperature: weather?.temperature,
        humidity: weather?.humidity,
      }
    });
  };

  const results = getRecommendation.data;

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="mb-6">
              <h1 className="text-3xl font-serif font-bold tracking-tight text-primary">Farm Advisor</h1>
              <p className="text-muted-foreground mt-2">
                Enter your soil details to get AI-powered crop and fertilizer recommendations.
              </p>
            </div>

            <Card className="border-border/60 shadow-sm overflow-hidden">
              {/* Location/Weather Banner */}
              <div className="bg-muted px-6 py-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-background rounded-full p-2 text-primary shadow-sm">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium">Location & Climate</h3>
                    <p className="text-xs text-muted-foreground">
                      {weatherLoading ? "Detecting..." : 
                       weather ? `${weather.locationName} • ${weather.climateZone}` : 
                       locationError ? "Location unavailable" : "Detecting location..."}
                    </p>
                  </div>
                </div>
                {weather && (
                  <div className="flex gap-4 text-xs font-medium">
                    <div className="flex items-center gap-1">
                      <ThermometerSun className="h-3.5 w-3.5 text-amber-500" />
                      {weather.temperature}°C
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="h-3.5 w-3.5 text-blue-500" />
                      {weather.humidity}%
                    </div>
                  </div>
                )}
              </div>

              <CardContent className="p-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Soil Nutrients</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="nitrogen"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nitrogen (N)</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phosphorus"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phosphorus (P)</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="potassium"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Potassium (K)</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="ph"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Soil pH</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="moisture"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Moisture %</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Farming Context</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="season"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Season</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select season" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="kharif">Kharif (Monsoon)</SelectItem>
                                  <SelectItem value="rabi">Rabi (Winter)</SelectItem>
                                  <SelectItem value="zaid">Zaid (Summer)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="waterAvailability"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Water Access</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select water status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="irrigated">Fully Irrigated</SelectItem>
                                  <SelectItem value="rainfed">Rainfed</SelectItem>
                                  <SelectItem value="limited">Limited</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="preferredCrop"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Preferred Crop (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Wheat, Rice" {...field} />
                            </FormControl>
                            <FormDescription>We will prioritize analyzing this crop if provided.</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Separator />

                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Explanation Language</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {LANGUAGES.map(lang => (
                                <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full text-base py-6 font-medium"
                      disabled={getRecommendation.isPending}
                    >
                      {getRecommendation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Analyzing Data...
                        </>
                      ) : (
                        <>
                          <Sprout className="mr-2 h-5 w-5" />
                          Get Recommendations
                        </>
                      )}
                    </Button>
                    {getRecommendation.isError && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>
                          Failed to get recommendations. Please try again.
                        </AlertDescription>
                      </Alert>
                    )}
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-7">
            {!results && !getRecommendation.isPending && (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-xl bg-muted/30">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <Leaf className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-medium text-foreground mb-2">Awaiting Data</h3>
                <p className="text-muted-foreground max-w-sm">
                  Fill out the form with your soil details and click "Get Recommendations" to see expert advice tailored to your farm.
                </p>
              </div>
            )}

            {getRecommendation.isPending && (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 border rounded-xl bg-card shadow-sm">
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-6" />
                <h3 className="text-xl font-serif font-medium text-foreground mb-2">Analyzing your soil...</h3>
                <p className="text-muted-foreground max-w-sm">
                  Our AI is processing your soil health, climate conditions, and agricultural data to generate the best crop recommendations. This may take a few seconds.
                </p>
              </div>
            )}

            {results && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Crop Recommendations */}
                <Card>
                  <CardHeader className="bg-primary/5 pb-4 border-b">
                    <CardTitle className="flex items-center gap-2">
                      <Sprout className="h-5 w-5 text-primary" />
                      Recommended Crops
                    </CardTitle>
                    <CardDescription>Based on suitability score (0-100)</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    {results.crops.sort((a, b) => b.score - a.score).map((crop, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-base">{crop.name}</span>
                          <span className="text-sm font-bold text-primary">{crop.score}% Match</span>
                        </div>
                        <Progress value={crop.score} className="h-2" />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Fertilizer Schedule */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Fertilizer Schedule</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border overflow-hidden">
                      <Table>
                        <TableHeader className="bg-muted">
                          <TableRow>
                            <TableHead className="w-[150px]">Fertilizer</TableHead>
                            <TableHead>Dosage</TableHead>
                            <TableHead>Timing</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {results.fertilizer.map((fert, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{fert.name}</TableCell>
                              <TableCell>{fert.dosage}</TableCell>
                              <TableCell className="text-muted-foreground">{fert.timing}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Soil Corrections */}
                  <Card className="h-full">
                    <CardHeader>
                      <CardTitle className="text-lg text-destructive flex items-center gap-2">
                        <AlertCircle className="h-5 w-5" />
                        Soil Corrections
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {results.soil_correction.map((correction, index) => (
                          <li key={index} className="flex gap-3 text-sm">
                            <div className="h-1.5 w-1.5 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{correction}</span>
                          </li>
                        ))}
                        {results.soil_correction.length === 0 && (
                          <p className="text-sm text-muted-foreground italic">No corrections needed based on current data.</p>
                        )}
                      </ul>
                    </CardContent>
                  </Card>

                  {/* Summary / Location details */}
                  <Card className="h-full">
                    <CardHeader>
                      <CardTitle className="text-lg">Conditions Analyzed</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                      <div className="flex justify-between border-b pb-2">
                        <span className="text-muted-foreground">Location</span>
                        <span className="font-medium text-right">{results.location_details.detected_location}</span>
                      </div>
                      <div className="flex justify-between border-b pb-2">
                        <span className="text-muted-foreground">Temperature</span>
                        <span className="font-medium">{results.location_details.temperature}</span>
                      </div>
                      <div className="flex justify-between pb-2">
                        <span className="text-muted-foreground">Humidity</span>
                        <span className="font-medium">{results.location_details.humidity}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Expert Explanation */}
                <Card className="border-primary/20 shadow-sm bg-primary/5">
                  <CardHeader>
                    <CardTitle className="text-xl font-serif">Expert Advice</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        {form.getValues("language")} Translation
                      </h4>
                      <p className="text-base leading-relaxed text-foreground">
                        {results.explanation.local_language}
                      </p>
                    </div>
                    
                    <Separator className="bg-primary/20" />
                    
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        English
                      </h4>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {results.explanation.english}
                      </p>
                    </div>
                  </CardContent>
                </Card>

              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
