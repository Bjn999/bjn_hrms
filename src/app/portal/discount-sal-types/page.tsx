'use client';

import GenericSettingsPage from '@/components/GenericSettingsPage';

export default function DiscountSalTypesPage() {
  return (
    <GenericSettingsPage
      titleKey="discount_sal_types"
      nameKey="discount_name"
      addKey="add_discount"
      editKey="edit_discount"
      apiEndpoint="discount-sal-types"
      createPermission="create_discount_types"
      editPermission="edit_discount_types"
      deletePermission="delete_discount_types"
    />
  );
}
