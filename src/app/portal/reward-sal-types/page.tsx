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
      createPermission="create_additional_types"
      editPermission="edit_additional_types"
      deletePermission="delete_additional_types"
    />
  );
}
