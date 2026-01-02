import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Feedback() {
  const [rating, setRating] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!rating) return alert("Please select a feedback emoji 😊");

    // Later: send to backend
    console.log({ rating, comment });

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-2xl font-semibold text-green-600">
          ✅ Thank you for your feedback!
        </h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">
            Feedback on Evaluation
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-center font-medium">
            Was the evaluation helpful?
          </p>

          {/* Emoji rating */}
          <div className="flex justify-center gap-6 text-3xl">
            <button onClick={() => setRating("helpful")} className={rating === "helpful" ? "scale-125" : ""}>
              😊
            </button>
            <button onClick={() => setRating("okay")} className={rating === "okay" ? "scale-125" : ""}>
              😐
            </button>
            <button onClick={() => setRating("not_helpful")} className={rating === "not_helpful" ? "scale-125" : ""}>
              😞
            </button>
          </div>

          {/* Text feedback */}
          <Textarea
            placeholder="Any insights or suggestions? (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <Button className="w-full" onClick={handleSubmit}>
            Submit Feedback
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
