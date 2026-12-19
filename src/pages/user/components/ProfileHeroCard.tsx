import React from "react";
import { Mail, Calendar, Pencil, Camera } from "lucide-react";
import { Card } from "../../../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";

export interface ProfileHeroStat {
  label: string;
  value: string;
}

interface ProfileHeroCardProps {
  name: string;
  avatar: string;
  role?: string;
  email: string;
  joinedDate?: string;
  stats: ProfileHeroStat[];
  /** Shows a pencil button on the banner; used on the read-only page hero. */
  onEditClick?: () => void;
  /** Shows a camera overlay on the avatar; used inside the edit dialog. */
  onAvatarChange?: (file: File) => void;
  /** Skip the outer dark card chrome — use when already embedded in a dark container (e.g. the edit dialog). */
  bare?: boolean;
}

export const ProfileHeroCard: React.FC<ProfileHeroCardProps> = ({
  name,
  avatar,
  role,
  email,
  joinedDate,
  stats,
  onEditClick,
  onAvatarChange,
  bare,
}) => {
  const content = (
    <>
      <div className='relative h-20 bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 sm:h-24'>
        {onEditClick && (
          <button
            type='button'
            onClick={onEditClick}
            aria-label='Edit profile'
            className='absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20'>
            <Pencil className='h-3.5 w-3.5' />
          </button>
        )}
      </div>

      <div className='px-5 pb-5 sm:px-6 sm:pb-6'>
        <div className='relative inline-block -mt-8 sm:-mt-10'>
          <Avatar className='h-16 w-16 rounded-2xl border-4 border-zinc-900 shadow-lg sm:h-20 sm:w-20'>
            {avatar && <AvatarImage className='rounded-2xl object-cover' src={avatar} alt={name} />}
            <AvatarFallback className='rounded-2xl bg-zinc-700 text-lg font-semibold text-white'>
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {onAvatarChange && (
            <label className='absolute -bottom-1 -right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 text-white shadow hover:bg-zinc-700'>
              <Camera className='h-3 w-3' />
              <input
                type='file'
                accept='image/*'
                className='hidden'
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onAvatarChange(file);
                }}
              />
            </label>
          )}
        </div>

        <div className='mt-3'>
          <h1 className='text-xl font-semibold leading-tight text-white sm:text-2xl'>{name}</h1>
          <div className='mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-zinc-400'>
            {role && <span className='font-medium text-zinc-300'>{role}</span>}
            {role && <span className='text-zinc-600'>·</span>}
            <span className='flex items-center gap-1'>
              <Mail className='h-3 w-3' />
              {email}
            </span>
            {joinedDate && (
              <>
                <span className='text-zinc-600'>·</span>
                <span className='flex items-center gap-1'>
                  <Calendar className='h-3 w-3' />
                  Joined {joinedDate}
                </span>
              </>
            )}
          </div>
        </div>

        {stats.length > 0 && (
          <div className='mt-4 flex items-center gap-6 border-t border-dashed border-zinc-800 pt-3'>
            {stats.map((stat) => (
              <div key={stat.label} className='flex flex-col'>
                <span className='text-[10px] font-semibold uppercase tracking-wide text-zinc-500'>
                  {stat.label}
                </span>
                <span className='mt-0.5 text-sm font-medium text-zinc-100'>{stat.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );

  if (bare) return content;

  return (
    <Card className='overflow-hidden border-zinc-800 bg-zinc-900 p-0 text-white shadow-lg'>
      {content}
    </Card>
  );
};
