import React from "react";
import { Mail, Calendar, Pencil, Camera, ShieldCheck } from "lucide-react";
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
      <div
        className='relative h-24 overflow-hidden bg-zinc-950 sm:h-28'
        style={{
          backgroundImage:
            "radial-gradient(ellipse 480px 220px at 88% -10%, rgba(214,178,103,0.22), transparent 70%), radial-gradient(ellipse 320px 160px at 8% 110%, rgba(255,255,255,0.05), transparent 70%)",
        }}>
        <div
          className='absolute inset-0 opacity-[0.07]'
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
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
        <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
          <div className='flex items-end gap-4'>
            <div className='relative -mt-10 shrink-0 sm:-mt-12'>
              <div className='rounded-2xl bg-gradient-to-br from-[#d6b267] via-zinc-700 to-zinc-900 p-[2px] shadow-lg'>
                <Avatar className='h-16 w-16 rounded-[14px] border-[3px] border-zinc-950 sm:h-20 sm:w-20'>
                  {avatar && (
                    <AvatarImage className='rounded-[12px] object-cover' src={avatar} alt={name} />
                  )}
                  <AvatarFallback className='rounded-[12px] bg-zinc-800 text-lg font-semibold text-white'>
                    {name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
              {onAvatarChange && (
                <label className='absolute -bottom-1.5 -right-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 text-white shadow hover:bg-zinc-700'>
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

            <div className='min-w-0 pb-0.5'>
              <div className='flex flex-wrap items-center gap-2'>
                <h1 className='truncate text-xl font-semibold leading-tight text-white sm:text-2xl'>
                  {name}
                </h1>
                {role && (
                  <span className='inline-flex items-center gap-1 rounded-full border border-[#d6b267]/30 bg-[#d6b267]/10 px-2 py-0.5 text-[11px] font-medium text-[#e3c888]'>
                    <ShieldCheck className='h-3 w-3' />
                    {role}
                  </span>
                )}
              </div>
              <div className='mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-zinc-400'>
                <span className='flex items-center gap-1.5'>
                  <Mail className='h-3 w-3' />
                  {email}
                </span>
                {joinedDate && (
                  <span className='flex items-center gap-1.5'>
                    <Calendar className='h-3 w-3' />
                    Joined {joinedDate}
                  </span>
                )}
              </div>
            </div>
          </div>

          {stats.length > 0 && (
            <div className='flex items-center justify-between gap-3 self-stretch border-t border-zinc-800 pt-3 sm:justify-start sm:gap-6 sm:self-auto sm:border-t-0 sm:pt-0'>
              {stats.map((stat, i) => (
                <React.Fragment key={stat.label}>
                  {i > 0 && <span className='hidden h-8 w-px bg-zinc-800 sm:block' />}
                  <div className='flex min-w-0 flex-col'>
                    <span className='text-lg font-semibold leading-none tabular-nums text-zinc-100'>
                      {stat.value}
                    </span>
                    <span className='mt-1 truncate text-[11px] text-zinc-500'>
                      {stat.label}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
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
