import React from 'react';
import ServiceDetail from '@/components/ServiceDetail';

interface PageProps {
    params: Promise<{
        slug: string;
        serviceId: string;
    }>;
}

export default async function ServicePage({ params }: PageProps) {
    const { slug, serviceId } = await params;

    // En un entorno real, usarías el slug y serviceId para hacer fetch 
    // de los datos específicos del servicio en el servidor antes de pasarlos.
    return <ServiceDetail storeSlug={slug} serviceId={serviceId} />;
}
