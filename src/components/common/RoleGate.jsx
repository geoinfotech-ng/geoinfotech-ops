import React from 'react';
import { usePermissions } from '../../hooks/usePermissions';

export default function RoleGate({ permission, minimumRole, children, fallback = null }) {
  const { can, isAtLeast } = usePermissions();

  if (permission && !can(permission)) return fallback;
  if (minimumRole && !isAtLeast(minimumRole)) return fallback;
  return children;
}
