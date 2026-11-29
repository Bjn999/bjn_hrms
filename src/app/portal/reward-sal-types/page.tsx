'use client';

import GenericSettingsPage from '@/components/GenericSettingsPage';

export default function RewardSalTypesPage() {
  return (
    <GenericSettingsPage
      titleKey="reward_sal_types"
      nameKey="reward_name"
      addKey="add_reward"
      editKey="edit_reward"
      apiEndpoint="reward-sal-types"
      createPermission="create_reward_types"
      editPermission="edit_reward_types"
      deletePermission="delete_reward_types"
    />
  );
}
