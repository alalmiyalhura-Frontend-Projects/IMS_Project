import { useGetIdentity } from '@refinedev/core';

import { cn } from '@utils/cn.util';
import { Skeleton } from '@base/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@base/avatar';

type User = {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  avatar?: string;
};

export function UserAvatar() {
  const { data: user, isLoading: userIsLoading } = useGetIdentity<User>();

  if (userIsLoading || !user) {
    return <Skeleton className={cn('h-10', 'w-10', 'rounded-full')} />;
  }

  const { fullName, avatar } = user;

  return (
    <Avatar className={cn('h-10', 'w-10')}>
      {avatar && <AvatarImage src={avatar} alt={fullName} />}
      <AvatarFallback>{getInitials(fullName)}</AvatarFallback>
    </Avatar>
  );
}

const getInitials = (name = '') => {
  const names = name.split(' ');
  let initials = names[0]?.substring(0, 1).toUpperCase() || '';

  if (names.length > 1) {
    const lastInitial = names[names.length - 1]?.substring(0, 1).toUpperCase();
    if (lastInitial) {
      initials += lastInitial;
    }
  }
  return initials;
};

UserAvatar.displayName = 'UserAvatar';
