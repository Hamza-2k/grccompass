"use server";
import { getBrowserSupabase } from '@/lib/supabase/client';
import { FrameworkDetail } from '../../../types/Detail_type';
import { ConsoleLogWriter } from 'drizzle-orm';

export async function FetchDetails(name: string): Promise<FrameworkDetail[]> {
    const supabase = getBrowserSupabase();

    const { data, error } = await supabase.rpc("get_framework_details", { p_frameworkname: name });
    if (error) {
        console.log('Error fetching framework details:', error);
        return [];
    }
    return data.map((item: any) => ({
        frameworkname: item.frameworkname,
        framework_metadata: {
            Framework_created_at: item.Framework_created_at,
            Framework_updated_at: item.Framework_updated_at,
            key_requirements: item.key_requirements,
            version_label: item.version_label
        },
        regulatory: {
            regulatory_status: item.regulatory_status,
            regulatory_name: item.regulatory_name,
            regulatory_website: item.regulatory_website,
            regulatory_phone: item.regulatory_phone,
            regulatory_contact_email: item.regulatory_contact_email
        },
        document: {
            document_title: item.document_title,
            document_website: item.document_website,
            document_summary: item.document_summary
        },
        mapping: {
            function_name: item.function_name,
            category_name: item.category_name,
            category_fullname: item.category_fullname,
            category_description: item.category_description,
            subcategory_name: item.subcategory_name,
            subsubcategory_description: item.subcategory_description
        }
    }));
}