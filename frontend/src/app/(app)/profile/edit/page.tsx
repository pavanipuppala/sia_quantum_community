"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/store/useAuthStore";

export default function ProfileEditPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [formData, setFormData] = useState({
    avatar_url: "",
    cover_image_url: "",
    full_name: "",
    bio: "",
    institution: "",
    skills: "",
    interests: "",
  });

  const { user } = useAuthStore();
  const currentUserId = user?.id;

  useEffect(() => {
    async function loadData() {
      try {
        if (!currentUserId) return;
        const data = await fetchApi(`/profiles/${currentUserId}`);
        setFormData({
          avatar_url: data.avatar_url || "",
          cover_image_url: data.cover_image_url || "",
          full_name: data.full_name || "",
          bio: data.bio || "",
          institution: data.institution || "",
          skills: data.skills || "",
          interests: data.interests || "",
        });
      } catch (err) {
        // If profile doesn't exist (404), we will create it
        setIsNew(true);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentUserId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isNew) {
        await fetchApi(`/profiles/?user_id=${currentUserId}`, {
          method: "POST",
          body: JSON.stringify(formData)
        });
      } else {
        await fetchApi(`/profiles/${currentUserId}`, {
          method: "PUT",
          body: JSON.stringify(formData)
        });
      }
      router.push("/profile");
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{isNew ? "Create Profile" : "Edit Profile"}</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">Full Name</label>
            <Input 
              placeholder="e.g. Marie Curie"
              value={formData.full_name}
              onChange={e => setFormData(f => ({ ...f, full_name: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">Avatar URL</label>
            <Input 
              placeholder="https://example.com/avatar.jpg"
              value={formData.avatar_url}
              onChange={e => setFormData(f => ({ ...f, avatar_url: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">Cover Image URL</label>
            <Input 
              placeholder="https://example.com/cover.jpg"
              value={formData.cover_image_url}
              onChange={e => setFormData(f => ({ ...f, cover_image_url: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">Institution</label>
            <Input 
              placeholder="e.g. University of Quantum"
              value={formData.institution}
              onChange={e => setFormData(f => ({ ...f, institution: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">Bio</label>
            <Textarea 
              placeholder="Tell us about yourself..."
              className="min-h-[120px]"
              value={formData.bio}
              onChange={e => setFormData(f => ({ ...f, bio: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">Skills</label>
            <Input 
              placeholder="e.g. Python, Machine Learning (comma separated)"
              value={formData.skills}
              onChange={e => setFormData(f => ({ ...f, skills: e.target.value }))}
            />
          </div>
        </div>
        
        <div className="flex gap-4 items-center">
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Profile
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
