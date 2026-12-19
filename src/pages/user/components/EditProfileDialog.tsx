import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../../components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "../../../components/ui/drawer";
import { X } from "lucide-react";
import { Input } from "../../../components/ui/input";
import { useIsMobile } from "../../../components/hooks/use-mobile";
import { updateUserInfo, changeUserPassword } from "../../../api/user";
import { OTPVerificationDialog } from "../../../components/OTPVerificationDialog";
import { Dots } from "../../../components/loading-ui/dots";
import { ProfileHeroCard, ProfileHeroStat } from "./ProfileHeroCard";

interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: {
    name: string;
    email: string;
    avatar: string;
    role?: string;
    mobile_number?: string;
    whatsapp_number?: string;
  };
  stats?: ProfileHeroStat[];
  onProfileUpdate: () => void;
}

const pillButton =
  "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-200 disabled:opacity-50 disabled:pointer-events-none";

export const EditProfileDialog: React.FC<EditProfileDialogProps> = ({
  open,
  onOpenChange,
  profile,
  stats = [],
  onProfileUpdate,
}) => {
  const isMobile = useIsMobile();

  const [name, setName] = useState(profile.name);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOTPDialog, setShowOTPDialog] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setAvatarFile(null);
      setAvatarPreview("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }, [open, profile.name]);

  const handleAvatarChange = (file: File) => {
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      let response;
      if (avatarFile) {
        const fd = new FormData();
        fd.append("name", name);
        fd.append("avatar", avatarFile);
        response = await updateUserInfo(fd);
      } else {
        response = await updateUserInfo({ name });
      }

      if (response.success) {
        toast.success("Profile updated");
        onProfileUpdate();
      } else {
        toast.error(response.error || "Failed to update profile");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleRequestPasswordChange = () => {
    if (newPassword !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setShowOTPDialog(true);
  };

  const performPasswordChange = async (otp: string) => {
    try {
      setIsSavingPassword(true);
      const response = await changeUserPassword({ otp, newPassword });
      if (response.success) {
        toast.success("Password updated successfully");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(response.error || "Failed to update password");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSavingPassword(false);
    }
  };

  const darkInput =
    "border-zinc-700 bg-zinc-800 text-white placeholder:text-zinc-500 focus-visible:ring-zinc-600";

  const body = (
    <div className='px-5 pb-5 sm:px-6 sm:pb-6'>
      {/* Name / avatar row */}
      <div className='border-t border-dashed border-zinc-800 pt-4'>
        <div className='flex items-center justify-between'>
          <span className='text-[10px] font-semibold uppercase tracking-wide text-zinc-500'>
            Profile
          </span>
          <button
            type='button'
            onClick={handleSaveProfile}
            disabled={isSavingProfile || !name.trim()}
            className={pillButton}>
            {isSavingProfile ? <Dots className='h-3 w-3 text-current' /> : "Save"}
          </button>
        </div>
        <Input
          className={`mt-2 ${darkInput}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder='Full name'
        />
        <p className='mt-1.5 text-xs text-zinc-500'>
          Tap the avatar on the banner above to change your photo.
        </p>
      </div>

      {/* Password row */}
      <div className='mt-4 border-t border-dashed border-zinc-800 pt-4'>
        <div className='flex items-center justify-between'>
          <span className='text-[10px] font-semibold uppercase tracking-wide text-zinc-500'>
            Password
          </span>
          <button
            type='button'
            onClick={handleRequestPasswordChange}
            disabled={!newPassword || !confirmPassword || isSavingPassword}
            className={pillButton}>
            {isSavingPassword ? <Dots className='h-3 w-3 text-current' /> : "Update"}
          </button>
        </div>
        <div className='mt-2 space-y-2'>
          <Input
            type='password'
            placeholder='New password'
            className={darkInput}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            type='password'
            placeholder='Confirm new password'
            className={darkInput}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
      </div>
    </div>
  );

  const hero = (
    <ProfileHeroCard
      bare
      name={name}
      avatar={avatarPreview || profile.avatar}
      role={profile.role}
      email={profile.email}
      stats={stats}
      onAvatarChange={handleAvatarChange}
    />
  );

  return (
    <>
      {!isMobile ? (
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogContent className='gap-0 overflow-hidden rounded-2xl border-zinc-800 bg-zinc-900 p-0 text-white sm:max-w-md'>
            <DialogTitle className='sr-only'>Edit Profile</DialogTitle>
            <DialogDescription className='sr-only'>
              Update your personal information and password
            </DialogDescription>
            {hero}
            {body}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={onOpenChange}>
          <DrawerContent className='border-zinc-800 bg-zinc-900 text-white'>
            <DrawerTitle className='sr-only'>Edit Profile</DrawerTitle>
            <DrawerDescription className='sr-only'>
              Update your personal information and password
            </DrawerDescription>
            <DrawerClose className='absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20'>
              <X className='h-3.5 w-3.5' />
              <span className='sr-only'>Close</span>
            </DrawerClose>
            <div className='max-h-[85vh] overflow-y-auto'>
              {hero}
              {body}
            </div>
          </DrawerContent>
        </Drawer>
      )}

      {profile.email && (
        <OTPVerificationDialog
          open={showOTPDialog}
          onOpenChange={setShowOTPDialog}
          mobile_number={profile.mobile_number || ""}
          email={profile.email}
          purpose='password_reset'
          title='Verify password change'
          description='For security, please verify your identity before changing your password'
          onVerificationSuccessWithOTP={performPasswordChange}
          onVerificationFailure={(error) => console.error("OTP failed:", error)}
          autoSendOnMount
        />
      )}
    </>
  );
};
