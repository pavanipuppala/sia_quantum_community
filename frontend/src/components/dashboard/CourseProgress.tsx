import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle } from "lucide-react";

export function CourseProgress() {
  const courses = [
    { title: "Introduction to Qiskit", progress: 75, lastActive: "2 hours ago" },
    { title: "Quantum Algorithms", progress: 30, lastActive: "1 day ago" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Courses</CardTitle>
        <CardDescription>Continue where you left off.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {courses.map((course, i) => (
          <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg gap-4">
            <div className="flex-1 space-y-1">
              <h4 className="font-semibold">{course.title}</h4>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="w-full bg-secondary h-2 rounded-full overflow-hidden max-w-[200px]">
                  <span className="bg-primary h-full block" style={{ width: `${course.progress}%` }}></span>
                </span>
                <span>{course.progress}%</span>
              </div>
              <p className="text-xs text-muted-foreground">Last active {course.lastActive}</p>
            </div>
            <Button variant="secondary" size="sm" className="w-full sm:w-auto">
              <PlayCircle className="mr-2 h-4 w-4" />
              Continue Learning
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
