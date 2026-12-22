import { Metadata } from "next"
import { buildOpenGraph, pageTitle } from "@lib/util/seo"
import { Suspense } from "react"

import HeroBlock from "@modules/home/components/hero-block"
import FeaturesBanner from "@modules/home/components/features-banner"
import ProductCarousel from "@modules/home/components/product-carousel"
import InterstitialBanner from "@modules/home/components/interstitial-banner"
import EditorialBlock from "@modules/home/components/editorial-block"
import LifestyleBlock from "@modules/home/components/lifestyle-block"
import CategoryGrid from "@modules/home/components/category-grid"
import SeasonBand from "@modules/home/components/season-band"
import { getActiveStorePromotion } from "@lib/data/store-promotions"
import { getHomeSeo } from "@lib/data/home-seo"
import { getRegion } from "@lib/data/regions"
import { getTrendingProducts } from "@lib/data/home-products"

// ISR: Revalidate every hour to reduce function invocations
export const revalidate = 3600

const DEFAULT_TITLE = "Inicio | Cristales, Cuarzos y Joyería Artesanal en México"
const DEFAULT_DESCRIPTION =
  "Explora nuestra colección de cristales, cuarzos y joyería artesanal. Amatistas, cuarzo rosa, obsidiana y más. Envíos a todo México con garantía de calidad."

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getHomeSeo()
  return {
    title: pageTitle(seo.meta_title, DEFAULT_TITLE),
    description: seo.meta_description ?? DEFAULT_DESCRIPTION,
    openGraph: buildOpenGraph({
      title:
        seo.meta_title ?? "CuarzosMX - Cristales, Cuarzos y Joyería Artesanal",
      description:
        seo.meta_description ??
        "Explora nuestra colección de cristales, cuarzos y joyería artesanal. Piezas únicas con envíos a todo México.",
      path: "/",
    }),
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const [region, trendingSection, promotionState, homeSeo] = await Promise.all([
    getRegion(countryCode),
    getTrendingProducts(countryCode, 4),
    getActiveStorePromotion(),
    getHomeSeo(),
  ])

  if (!region) {
    return null
  }

  return (
    <>
      {/* 0. Franja de temporada: solo con promoción vigente */}
      <SeasonBand promotion={promotionState.promotion} />

      {/* 1. Sección Hero */}
      <Suspense
        fallback={
          <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3">
              <div className="col-span-2 row-span-2 aspect-square bg-gray-100 rounded-lg animate-pulse" />
              <div className="aspect-square bg-gray-100 rounded-lg animate-pulse" />
              <div className="aspect-square bg-gray-100 rounded-lg animate-pulse" />
              <div className="aspect-square bg-gray-100 rounded-lg animate-pulse" />
              <div className="aspect-square bg-gray-100 rounded-lg animate-pulse" />
            </div>
          </section>
        }
      >
        <HeroBlock />
      </Suspense>

      {/* Título principal: solo si se escribió en "SEO del Inicio" */}
      {homeSeo.h1 && (
        <h1 className="font-serenity text-center text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 px-4 pt-10 [text-wrap:balance]">
          {homeSeo.h1}
        </h1>
      )}

      {/* 2. Banner de Características */}
      <FeaturesBanner />

      {/* 3. Explora Nuestras Categorías */}
      <CategoryGrid countryCode={countryCode} />

      {/* 4. Encuentra tu Intención */}
      <LifestyleBlock countryCode={countryCode} />

      {/* 6. Cuarzos Según tu Signo */}
      <InterstitialBanner />

      {/* 7. Bloque Editorial */}
      <EditorialBlock countryCode={countryCode} />

      {/* 8. En Tendencia */}
      <ProductCarousel
        title={trendingSection.title}
        subtitle={trendingSection.subtitle}
        products={trendingSection.products}
        region={region}
        viewAllLink={trendingSection.viewAllLink}
      />
    </>
  )
}

