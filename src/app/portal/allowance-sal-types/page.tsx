'use client';

import GenericSettingsPage from '@/components/GenericSettingsPage';

export default function AllowanceSalTypesPage() {
  return (
    <GenericSettingsPage
      titleKey="allowance_sal_types"
      nameKey="allowance_name"
      addKey="add_allowance"
      editKey="edit_allowance"
      apiEndpoint="allowance-sal-types"
      createPermission="create_allowance_types"
      editPermission="edit_allowance_types"
      deletePermission="delete_allowance_types"
    />
  );
}
