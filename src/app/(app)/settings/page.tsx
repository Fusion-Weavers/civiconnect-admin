'use client';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Lock, Eye, EyeOff } from 'lucide-react';

export default function SettingsPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">

      <div className="flex justify-center">
        <div className="w-full max-w-4xl">
          <Card className="backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border border-gray-200 dark:border-gray-700 shadow-2xl rounded-2xl overflow-hidden transition-transform hover:scale-[1.02] hover:shadow-2xl duration-200">
            <CardHeader className="bg-gradient-to-r from-white via-blue-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border-b border-gray-200 dark:border-gray-700 text-center py-8">
              <div className="flex flex-col items-center space-y-4">
                <span className="rounded-full bg-gradient-to-tr from-teal-400 to-blue-400 p-4 shadow-lg">
                  <Lock className="h-8 w-8 text-white" />
                </span>
                <div>
                  <CardTitle className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Security Settings</CardTitle>
                  <CardDescription className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Update your account password and enhance security.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="current-password" className="text-base font-semibold text-gray-700 dark:text-gray-200">Current Password</Label>
                  <div className="relative">
                    <Input 
                      id="current-password" 
                      type={showCurrentPassword ? "text" : "password"}
                      placeholder="Enter your current password"
                      className="h-14 text-base bg-white/50 dark:bg-slate-800/50 border-2 border-gray-200 dark:border-gray-600 focus:border-teal-400 dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-800 transition-all duration-200 rounded-xl shadow-sm focus:shadow-md pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                    >
                      {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="new-password" className="text-base font-semibold text-gray-700 dark:text-gray-200">New Password</Label>
                  <div className="relative">
                    <Input 
                      id="new-password" 
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter your new password"
                      className="h-14 text-base bg-white/50 dark:bg-slate-800/50 border-2 border-gray-200 dark:border-gray-600 focus:border-teal-400 dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-800 transition-all duration-200 rounded-xl shadow-sm focus:shadow-md pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                    >
                      {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="confirm-password" className="text-base font-semibold text-gray-700 dark:text-gray-200">Confirm New Password</Label>
                  <div className="relative">
                    <Input 
                      id="confirm-password" 
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your new password"
                      className="h-14 text-base bg-white/50 dark:bg-slate-800/50 border-2 border-gray-200 dark:border-gray-600 focus:border-teal-400 dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-800 transition-all duration-200 rounded-xl shadow-sm focus:shadow-md pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div className="pt-4">
                  <Button className="w-full h-14 text-lg bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 rounded-xl">
                    <Lock className="mr-3 h-5 w-5" />
                    Update Password
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}