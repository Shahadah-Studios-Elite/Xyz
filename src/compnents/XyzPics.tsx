import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { containsProfanity } from '../profanity';
import { Heart, Plus, X, Crown, Upload } from 'lucide-react';

interface XyzPicsProps {
  posts: any[];
  currentUserId: string;
  onOpenProfile: (userId: string) => void;
  onRefresh: () => void;
}

const CLOUDINARY_CLOUD_NAME = 'dkew2i36';
const CLOUDINARY_UPLOAD_PRESET = 'xyz_pics_unsigned';

export default function XyzPics({
  posts,
  currentUserId,
  onOpenProfile,
  onRefresh,
}: XyzPicsProps) {
  const picPosts = posts.filter((p) => Boolean(p.image_url));

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [caption, setCaption] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

      const res = await fetch(
        `https://cloudinary.com{CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      );
      const data = await res.json();
      if (data.secure_url) {
        setImageUrlInput(data.secure_url);
      } else {
        alert('Upload failed. Make sure "xyz_pics_unsigned" is saved as an Unsigned preset in Cloudinary.');
      }
    } catch {
      alert('Network error while uploading image.');
    }
    setUploading(false);
  };

  const handlePublishPic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrlInput.trim()) {
      alert('Upload an image or paste an image URL first.');
      return;
    }

    const cleanCaption = caption.trim() || '#XyzPics';
    if (containsProfanity(cleanCaption)) {
      alert('Your caption contains inappropriate language.');
      return;
    }

    const finalContent = cleanCaption.toLowerCase().includes('#xyzpics')
      ? cleanCaption
      : `${cleanCaption} #XyzPics`;

    const { error } = await supabase.from('posts').insert({
      content: finalContent.slice(0, 280),
      image_url: imageUrlInput.trim(),
      user_id: currentUserId,
    });

    if (error) {
      alert('Could not publish XyzPic: ' + error.message);
    } else {
      setCaption('');
      setImageUrlInput('');
      setShowPublishModal(false);
      onRefresh();
    }
  };

  const handleToggleLike = async (post: any) => {
    const alreadyLiked = (post.likes || []).some((l: any) => l.user_id === currentUserId);
    if (alreadyLiked) {
      await supabase
        .from('likes')
        .delete()
        .eq('user_id', currentUserId)
        .eq('post_id', post.id);
    } else {
      await supabase
        .from('likes')
        .insert({ user_id: currentUserId, post_id: post.id });
    }
    onRefresh();
  };
