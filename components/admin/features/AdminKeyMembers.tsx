"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Camera,
  GraduationCap,
  Building,
  Save,
  UploadCloud,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { getKeyMembers, saveKeyMember, deleteKeyMember } from "@/lib/actions/admin";

interface KeyMember {
  id: string;
  member_id?: string;
  name: string;
  credentials?: string;
  role: string;
  institution: string;
  image_url: string;
  bio: string;
  display_order: number;
}

export function AdminKeyMembers() {
  const [members, setMembers] = useState<KeyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<KeyMember | null>(null);
  const [formData, setFormData] = useState<Partial<KeyMember>>({
    name: "",
    role: "",
    institution: "",
    credentials: "",
    image_url: "",
    bio: "",
    display_order: 0,
  });

  // File upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [useUploadedImage, setUseUploadedImage] = useState(false);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const data = await getKeyMembers();
      setMembers(data || []);
    } catch (err: any) {
      console.error("Error fetching members:", err);
      setError("Failed to load key members from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleOpenModal = (member?: KeyMember) => {
    setImagePreview("");
    setUseUploadedImage(false);
    if (member) {
      setEditingMember(member);
      setFormData(member);
      setImagePreview(member.image_url || "");
    } else {
      setEditingMember(null);
      setFormData({
        name: "",
        role: "",
        institution: "",
        credentials: "",
        image_url: "",
        bio: "",
        display_order: members.length,
      });
    }
    setIsModalOpen(true);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview immediately
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setUploadingImage(true);

    try {
      // Upload via FormData to a server action
      const uploadForm = new FormData();
      uploadForm.append("file", file);
      const res = await fetch("/api/upload-member-image", {
        method: "POST",
        body: uploadForm,
      });
      const data = await res.json();
      if (data.url) {
        setFormData({ ...formData, image_url: data.url });
        setUseUploadedImage(true);
      } else {
        setError(data.error || "Upload failed");
      }
    } catch (err: any) {
      setError("Failed to upload image. You can paste a URL instead.");
      setImagePreview("");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const id = editingMember ? editingMember.id : null;
      const result = await saveKeyMember(id, formData);

      if (result.success) {
        setSuccess(editingMember ? "Member updated successfully!" : "Member added successfully!");
        setIsModalOpen(false);
        fetchMembers();
      } else {
        throw new Error(result.error || "Save operation failed.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this member?")) return;

    setLoading(true);
    try {
      const result = await deleteKeyMember(id);
      if (result.success) {
        setSuccess("Member deleted successfully!");
        fetchMembers();
      } else {
        throw new Error(result.error || "Delete operation failed.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-[#9b1d20]" />
            Key Members Management
          </h1>
          <p className="text-sm font-bold text-gray-400 mt-2 uppercase tracking-widest">Configure leadership and faculty profiles</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-8 py-4 bg-[#9b1d20] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 hover:-translate-y-1 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add New Member
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5" /> {error}
          <button onClick={() => setError("")} className="ml-auto"><X size={16} /></button>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-600 text-xs font-bold flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" /> {success}
          <button onClick={() => setSuccess("")} className="ml-auto"><X size={16} /></button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, role or institution..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:outline-none focus:ring-4 focus:ring-red-100/30 transition-all text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <button className="p-4 bg-gray-50 text-gray-400 rounded-2xl hover:bg-red-50 hover:text-[#9b1d20] transition-colors">
            <Filter className="w-5 h-5" />
          </button>
          <div className="h-10 w-px bg-gray-100 mx-2 hidden md:block" />
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-4">
            {filteredMembers.length} Profiles Found
          </p>
        </div>
      </div>

      {/* Grid View */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[3rem] border border-dashed border-gray-200">
          <Loader2 className="w-10 h-10 text-[#9b1d20] animate-spin mb-4" />
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Synchronizing Database...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredMembers.map((member) => (
            <div key={member.id} className="group bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-red-900/5 transition-all duration-500 overflow-hidden flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={member.image_url || "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=400"}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white rounded-full text-[10px] font-black uppercase tracking-widest border border-white/30">
                    Order: {member.display_order}
                  </span>
                </div>
              </div>

              <div className="p-8 flex-1 flex flex-col">
                <h3 className="text-lg font-black text-gray-900 leading-tight mb-1 group-hover:text-[#9b1d20] transition-colors">{member.name}</h3>
                <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-4">{member.role}</p>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-gray-500">
                    <Building className="w-3.5 h-3.5 opacity-50" />
                    <span className="text-xs font-bold truncate">{member.institution}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-500">
                    <GraduationCap className="w-3.5 h-3.5 opacity-50" />
                    <span className="text-xs font-bold truncate">{member.credentials || "No credentials listed"}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed mb-8 flex-1">
                  {member.bio}
                </p>

                <div className="flex items-center gap-3 pt-6 border-t border-gray-50 mt-auto">
                  <button
                    onClick={() => handleOpenModal(member)}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 text-gray-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-50 hover:text-blue-600 transition-all"
                  >
                    <Edit2 className="w-3 h-3" /> Edit Profile
                  </button>
                  <button
                    onClick={() => handleDelete(member.id)}
                    className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-red-50 hover:text-red-600 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit/Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="flex flex-col h-[90vh]">
              {/* Modal Header */}
              <div className="px-10 py-8 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center gap-4">
                  <div className={cn("p-3 rounded-2xl", editingMember ? "bg-blue-50 text-blue-600" : "bg-red-50 text-[#9b1d20]")}>
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">
                      {editingMember ? "Edit Key Member Profile" : "Register New Key Member"}
                    </h2>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Management Console</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-3 bg-gray-50 text-gray-400 rounded-full hover:bg-red-50 hover:text-red-600 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto px-10 py-10 space-y-10">
                <form id="member-form" onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-red-100/30 transition-all"
                        placeholder="e.g. Prof. Dr. Amiya Bhaumik"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Official Role</label>
                      <input
                        type="text"
                        required
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-red-100/30 transition-all"
                        placeholder="e.g. President"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Institution</label>
                      <input
                        type="text"
                        required
                        value={formData.institution}
                        onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-red-100/30 transition-all"
                        placeholder="e.g. Lincoln University College"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Academic Credentials (Optional)</label>
                      <input
                        type="text"
                        value={formData.credentials}
                        onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-red-100/30 transition-all"
                        placeholder="e.g. MD, PhD"
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* File Upload + URL Fallback */}
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Profile Image</label>

                      {/* Upload from computer */}
                      <div
                        className={cn(
                          "relative border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all hover:border-[#9b1d20] hover:bg-red-50/30",
                          imagePreview ? "border-emerald-300 bg-emerald-50/30" : "border-gray-200 bg-gray-50"
                        )}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {uploadingImage ? (
                          <div className="flex flex-col items-center gap-2 py-4">
                            <Loader2 className="w-6 h-6 text-[#9b1d20] animate-spin" />
                            <span className="text-xs font-bold text-gray-500">Uploading...</span>
                          </div>
                        ) : imagePreview ? (
                          <div className="flex flex-col items-center gap-3 py-2">
                            <img src={imagePreview} alt="Preview" className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-sm" />
                            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Image selected
                            </span>
                            <span className="text-[9px] text-gray-400">Click to change</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 py-4">
                            <UploadCloud className="w-6 h-6 text-gray-400" />
                            <span className="text-xs font-bold text-gray-500">Click to upload from computer</span>
                            <span className="text-[9px] text-gray-400">JPG, PNG, or WebP · Max 5MB</span>
                          </div>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={handleFileSelect}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>

                      {/* OR paste URL */}
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                          <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center">
                          <span className="bg-white px-3 text-[9px] font-bold text-gray-400 uppercase tracking-widest">or paste URL</span>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={formData.image_url}
                        onChange={(e) => {
                          setFormData({ ...formData, image_url: e.target.value });
                          setImagePreview(e.target.value || "");
                          setUseUploadedImage(false);
                        }}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-red-100/30 transition-all text-xs"
                        placeholder="https://example.com/photo.jpg"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Display Order</label>
                      <input
                        type="number"
                        value={formData.display_order}
                        onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-red-100/30 transition-all"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Detailed Bio</label>
                      <textarea
                        required
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        rows={5}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold focus:ring-4 focus:ring-red-100/30 transition-all resize-none"
                        placeholder="Write a professional biography..."
                      />
                    </div>
                  </div>
                </form>
              </div>

              {/* Modal Footer */}
              <div className="px-10 py-8 border-t border-gray-50 bg-white flex items-center justify-between sticky bottom-0 z-10">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-8 py-4 bg-gray-50 text-gray-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="member-form"
                  disabled={loading}
                  className="px-12 py-4 bg-[#9b1d20] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 hover:-translate-y-1 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {editingMember ? "Update Profile" : "Save Profile"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
