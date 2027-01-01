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
import { X, UserRound, KeyRound, Eye, EyeOff, Check } from "lucide-react";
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

const actionButton =
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-[#d6b267] px-3.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-[#dcbb78] disabled:opacity-40 disabled:pointer-events-none";

const fieldLabel = "text-xs font-medium text-zinc-400";

const darkInput =
  "h-10 border-zinc-700 bg-zinc-800/80 text-white placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-[#d6b267]/50 focus-visible:border-[#d6b267]/40";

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
  const [showPassword, setShowPassword] = useState(false);
  const [showOTPDialog, setShowOTPDialog] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setAvatarFile(null);
      setAvatarPreview("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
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

  const hasAvatarChange = Boolean(avatarFile);
  const profileDirty = name.trim() !== profile.name.trim() || hasAvatarChange;

  const hasLengthRequirement = newPassword.length >= 8;
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const showPasswordHints = newPassword.length > 0 || confirmPassword.length > 0;

  const body = (
    <div className='px-5 pb-5 sm:px-6 sm:pb-6'>
      {/* Profile section */}
      <div className='border-t border-zinc-800 pt-4'>
        <div className='flex items-center justify-between gap-3'>
          <span className='inline-flex items-center gap-1.5 text-sm font-medium text-zinc-200'>
            <UserRound className='h-4 w-4 text-zinc-500' />
            Profile details
          </span>
          <button
            type='button'
            onClick={handleSaveProfile}
            disabled={isSavingProfile || !name.trim() || !profileDirty}
            className={actionButton}>
            {isSavingProfile ? (
              <Dots className='h-3 w-3 text-current' />
            ) : (
              "Save"
            )}
          </button>
        </div>

        <div className='mt-3 space-y-1.5'>
          <label htmlFor='profile-name' className={fieldLabel}>
            Full name
          </label>
          <Input
            id='profile-name'
            className={darkInput}
            value={name}
            autoComplete='name'
            onChange={(e) => setName(e.target.value)}
            placeholder='Your full name'
          />
        </div>
        <p className='mt-2 text-xs text-zinc-500'>
          Tap the avatar above to change your photo.
        </p>
      </div>

      {/* Password section */}
      <div className='mt-5 border-t border-zinc-800 pt-4'>
        <div className='flex items-center justify-between gap-3'>
          <span className='inline-flex items-center gap-1.5 text-sm font-medium text-zinc-200'>
            <KeyRound className='h-4 w-4 text-zinc-500' />
            Change password
          </span>
          <button
            type='button'
            onClick={handleRequestPasswordChange}
            disabled={
              !newPassword ||
              !confirmPassword ||
              isSavingPassword ||
              !hasLengthRequirement ||
              !passwordsMatch
            }
            className={actionButton}>
            {isSavingPassword ? <Dots className='h-3 w-3 text-current' /> : "Update"}
          </button>
        </div>

        <div className='mt-3 space-y-2.5'>
          <div className='space-y-1.5'>
            <label htmlFor='new-password' className={fieldLabel}>
              New password
            </label>
            <div className='relative'>
              <Input
                id='new-password'
                type={showPassword ? "text" : "password"}
                placeholder='At least 8 characters'
                className={`${darkInput} pr-10`}
                autoComplete='new-password'
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button
                type='button'
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className='absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-zinc-500 hover:text-zinc-300'>
                {showPassword ? (
                  <EyeOff className='h-4 w-4' />
                ) : (
                  <Eye className='h-4 w-4' />
                )}
              </button>
            </div>
          </div>
          <div className='space-y-1.5'>
            <label htmlFor='confirm-password' className={fieldLabel}>
              Confirm new password
            </label>
            <Input
              id='confirm-password'
              type={showPassword ? "text" : "password"}
              placeholder='Re-enter new password'
              className={darkInput}
              autoComplete='new-password'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {showPasswordHints && (
            <div className='flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5'>
              <span
                className={`inline-flex items-center gap-1 text-[11px] ${
                  hasLengthRequirement ? "text-emerald-400" : "text-zinc-500"
                }`}>
                <Check className='h-3 w-3' />
                8+ characters
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] ${
                  passwordsMatch ? "text-emerald-400" : "text-zinc-500"
                }`}>
                <Check className='h-3 w-3' />
                Passwords match
              </span>
            </div>
          )}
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
            <DialogTitle className='sr-only'>Edit profile</DialogTitle>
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
            <DrawerTitle className='sr-only'>Edit profile</DrawerTitle>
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
