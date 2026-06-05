"use client";

import { onValue, ref } from "firebase/database";
import { Scroll, Shield, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { db } from "@/shared/lib/firebase";
import styles from "./home.module.scss";

export default function HomeScreen() {
	const [isConnected, setIsConnected] = useState(false);

	useEffect(() => {
		const connectedRef = ref(db, ".info/connected");
		const unsubscribe = onValue(connectedRef, (snap) => {
			setIsConnected(!!snap.val());
		});

		return () => unsubscribe();
	}, []);

	return (
		<main className={styles.container}>
			<h1 className={styles.title}>BardSync</h1>
			<p className={styles.subtitle}>
				Immersive Audio & Visuals for your Tabletop RPGs
			</p>

			<section
				className={styles.card}
				aria-label="System Status and Navigation"
			>
				<output className={styles.status}>
					System Status:{" "}
					<strong>{isConnected ? "Online" : "Connecting..."}</strong>
				</output>

				<div className={styles.buttonGroup}>
					<Link href="/gm" className={styles.btn} aria-label="Go to GM Console">
						<Shield size={20} aria-hidden="true" /> GM Console
					</Link>
					<Link
						href="/player"
						className={styles.btn}
						aria-label="Go to Player View"
					>
						<Users size={20} aria-hidden="true" /> Player View
					</Link>
				</div>
			</section>

			<footer className={styles.footer}>
				<p>
					<Scroll size={16} className={styles.footerIcon} aria-hidden="true" />{" "}
					Crafted by Tcla for Game Masters
				</p>
			</footer>
		</main>
	);
}
