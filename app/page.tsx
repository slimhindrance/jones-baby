"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, Baby, Gift, Users, Calendar } from "lucide-react"
import Link from "next/link"
import Image from 'next/image'

const slideImages = [
	{
		src: "/expecting-couple-baby-shoes.png",
		caption: "Meet Sarah & Mike - Our Little One is Almost Here!",
	},
	{
		src: "/beautiful-baby-nursery.png",
		caption: "The Nursery is Ready - Now We Wait!",
	},
	{
		src: "/baby-shower-diapers-gifts.png",
		caption: "Join Our Diaper Raffle & Birth Predictions!",
	},
]

const rules = [
	{
		icon: <Gift className="h-6 w-6 text-primary" />,
		title: "Bring Diapers, Get Tickets",
		description:
			"For every pack of diapers you bring, you get one raffle ticket for amazing prizes!",
	},
	{
		icon: <Baby className="h-6 w-6 text-primary" />,
		title: "Make Your Predictions",
		description:
			"Guess the birth date, weight, length, and more details about our little one.",
	},
	{
		icon: <Users className="h-6 w-6 text-primary" />,
		title: "Join the Fun",
		description:
			"Register with your details and compete with family and friends.",
	},
	{
		icon: <Calendar className="h-6 w-6 text-primary" />,
		title: "Winners Announced",
		description:
			"Closest predictions win special prizes after baby arrives!",
	},
]

const images = {
  gift: '/images/gift.png',
  predict: '/images/predict.png',
  register: '/images/register.png',
  winner: '/images/winner.png'
}

export default function Home() {
	const [currentSlide, setCurrentSlide] = useState(0)

	useEffect(() => {
		const timer = setInterval(() => {
			setCurrentSlide((prev) => (prev + 1) % slideImages.length)
		}, 5000)
		return () => clearInterval(timer)
	}, [])

	const nextSlide = () => {
		setCurrentSlide((prev) => (prev + 1) % slideImages.length)
	}

	const prevSlide = () => {
		setCurrentSlide((prev) => (prev - 1 + slideImages.length) % slideImages.length)
	}

	return (
		<main className="container mx-auto px-4 py-8 max-w-4xl">
			{/* Hero Slideshow Section */}
			<section className="relative h-screen overflow-hidden">
				<div className="relative h-full">
					{slideImages.map((slide, index) => (
						<div
							key={index}
							className={`absolute inset-0 transition-opacity duration-1000 ${
								index === currentSlide ? "opacity-100" : "opacity-0"
							}`}
						>
							<img
								src={slide.src || "/placeholder.svg"}
								alt={slide.caption}
								className="h-full w-full object-cover"
							/>
							<div className="absolute inset-0 bg-black/40" />
						</div>
					))}

					{/* Slideshow Controls */}
					<button
						onClick={prevSlide}
						className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 text-white backdrop-blur-sm hover:bg-white/30 transition-colors"
					>
						<ChevronLeft className="h-6 w-6" />
					</button>
					<button
						onClick={nextSlide}
						className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 text-white backdrop-blur-sm hover:bg-white/30 transition-colors"
					>
						<ChevronRight className="h-6 w-6" />
					</button>

					{/* Slide Indicators */}
					<div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
						{slideImages.map((_, index) => (
							<button
								key={index}
								onClick={() => setCurrentSlide(index)}
								className={`h-3 w-3 rounded-full transition-colors ${
									index === currentSlide ? "bg-white" : "bg-white/50"
								}`}
							/>
						))}
					</div>

					{/* Hero Content */}
					<div className="absolute inset-0 flex items-center justify-center">
						<div className="text-center text-white px-4 max-w-4xl">
							<h1 className="font-serif text-5xl md:text-7xl font-bold mb-6">
								Welcome Baby!
							</h1>
							<p className="text-xl md:text-2xl mb-4 leading-relaxed">
								{slideImages[currentSlide].caption}
							</p>
							<p className="text-lg mb-8 opacity-90">
								Join our diaper raffle and make your predictions about our little
								one's arrival!
							</p>
							<Link href="/register">
								<Button
									size="lg"
									className="text-lg px-8 py-6 bg-primary hover:bg-primary/90"
								>
									Join the Raffle
								</Button>
							</Link>
						</div>
					</div>
				</div>
			</section>

			{/* Rules Section */}
			<section className="mb-12">
				<h2 className="text-3xl font-bold mb-6">How It Works</h2>
				<div className="grid md:grid-cols-2 gap-8">
					{rules.map((rule, index) => (
						<Card
							key={index}
							className="text-center p-6 hover:shadow-lg transition-shadow"
						>
							<CardContent className="pt-6">
								<div className="flex justify-center mb-4">
									<div className="rounded-full bg-accent/10 p-4">
										{rule.icon}
									</div>
								</div>
								<h3 className="font-serif text-xl font-semibold mb-3 text-foreground">
									{rule.title}
								</h3>
								<p className="text-muted-foreground leading-relaxed">
									{rule.description}
								</p>
							</CardContent>
						</Card>
					))}
				</div>

				<div className="text-center mt-16">
					<Link href="/register">
						<Button size="lg" className="text-lg px-8 py-6">
							Get Started Now
						</Button>
					</Link>
				</div>
			</section>

			{/* Footer */}
			<footer className="bg-muted py-12 px-4">
				<div className="max-w-4xl mx-auto text-center">
					<h3 className="font-serif text-2xl font-semibold mb-4 text-foreground">
						Can't Wait to Meet You, Little One!
					</h3>
					<p className="text-muted-foreground leading-relaxed">
						Thank you for being part of our journey. Your participation makes this
						celebration even more special.
					</p>
				</div>
			</footer>
		</main>
	)
}
