import React from "react";
import { UserPerformanceDetailResponse } from "../../../api/adminAudit";
import { ProfileHeroCard } from "./ProfileHeroCard";

interface UserProfileHeaderProps {
  name: string;
  email: string;
  avatar: string;
  role: string;
  phoneNumber: string;
  joinedDate?: string;
  userDetail: UserPerformanceDetailResponse | null;
  onEditClick: () => void;
}

export const UserProfileHeader: React.FC<UserProfileHeaderProps> = ({
  name,
  email,
  avatar,
  role,
  joinedDate,
  userDetail,
  onEditClick,
}) => {
  const totalOps = userDetail
    ? userDetail.summary.totalOrderActions +
      userDetail.summary.totalProductAdjustments
    : null;

  const stats = userDetail
    ? [
        { label: "All time ops", value: totalOps?.toLocaleString() ?? "—" },
        {
          label: "Order actions",
          value: userDetail.summary.totalOrderActions.toLocaleString(),
        },
        {
          label: "Stock adjustments",
          value: userDetail.summary.totalProductAdjustments.toLocaleString(),
        },
      ]
    : [];

  return (
    <ProfileHeroCard
      name={name}
      avatar={avatar}
      role={role}
      email={email}
      joinedDate={joinedDate}
      stats={stats}
      onEditClick={onEditClick}
    />
  );
};
