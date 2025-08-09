import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Target } from "lucide-react";
import type { LifeGoal } from "@shared/schema";

export default function GoalsSection() {
  const { data: goals, isLoading } = useQuery<LifeGoal[]>({
    queryKey: ["/api/goals"],
  });

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-secondary";
    if (progress >= 50) return "bg-primary";
    return "bg-accent";
  };

  const getBorderColor = (progress: number) => {
    if (progress >= 80) return "border-secondary";
    if (progress >= 50) return "border-primary";
    return "border-accent";
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center" data-testid="text-goals-title">
        <Target className="text-secondary mr-3 w-5 h-5" />
        Current Goals
      </h3>
      
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-2 bg-gray-200 rounded mb-1"></div>
              <div className="h-3 bg-gray-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      ) : goals && goals.length > 0 ? (
        <div className="space-y-4">
          {goals.slice(0, 3).map((goal: any, index: number) => (
            <div key={goal.id} className={`border-l-4 pl-4 ${getBorderColor(goal.progress)}`} data-testid={`card-goal-${index}`}>
              <h4 className="font-medium text-gray-800" data-testid={`text-goal-title-${index}`}>
                {goal.title}
              </h4>
              <div className="mt-2 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getProgressColor(goal.progress)}`}
                  style={{ width: `${goal.progress}%` }}
                  data-testid={`progress-goal-${index}`}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-1" data-testid={`text-goal-progress-${index}`}>
                {goal.targetValue && goal.currentValue !== undefined 
                  ? `${goal.currentValue} of ${goal.targetValue}`
                  : `${goal.progress}% Complete`
                }
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500" data-testid="text-no-goals">No goals set yet</p>
          <p className="text-gray-400 text-sm" data-testid="text-goals-prompt">Create your first life goal to get started</p>
        </div>
      )}
    </Card>
  );
}
