'use server'

import { createClient } from '@/utils/supabase/server'

export type HumorFlavorOption = { id: number; slug: string; is_pinned: boolean }

// Only flavors that have at least one public caption
export const fetchHumorFlavorsAction = async (): Promise<HumorFlavorOption[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('humor_flavors')
    .select('id, slug, is_pinned, captions!inner(id)')
    .eq('captions.is_public', true)
    .limit(1, { referencedTable: 'captions' }) // fetch one caption per flavor, not all of them
    .order('is_pinned', { ascending: false })
    .order('slug', { ascending: true })

  if (error) {
    console.error('Error fetching humor flavors:', error)
    return []
  }

  return (data ?? []).map((f) => ({
    id: f.id,
    slug: f.slug,
    is_pinned: f.is_pinned,
  }))
}