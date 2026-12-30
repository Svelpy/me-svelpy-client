<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { match, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { MazoTarjetas } from '#lib/components/features/auth/index.ts';
	import { AlertBox, Button, Input } from '#lib/components/ui/index.ts';
	import { MainLayout } from '#lib/components/layout/index.ts';
	import { LOGOS_ME } from '#lib/constants/index.ts';
	import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from '#lib/icons/outline/index.ts';
	import { errorService } from '#lib/services/index.ts';
	import { authStore, currentRole } from '#lib/stores/index.ts';
	import {
		canAccessRoute,
		getHomeRoute,
		isSafeRedirect,
		isSignInReason,
		resolveStaticRoute,
		SIGN_IN_REASON_MESSAGES,
		SIGN_IN_REASON_PARAM,
		validateSchema
	} from '#lib/utils/index.ts';
	import { rutaConQuery } from '#lib/utils/resolveRoute.ts';
	import { signInSchema } from '#lib/zod/auth.schema.ts';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let isLoading = $state(false);
	let fieldErrors = $state<Record<string, string>>({});
	let formError = $state('');
	let formulario = $state<HTMLFormElement>();

	// Por qué se llegó aquí (sesión vencida, página protegida, contraseña nueva); solo motivos conocidos
	const reason = $derived.by(() => {
		const value = page.url.searchParams.get(SIGN_IN_REASON_PARAM);
		return isSignInReason(value) ? value : null;
	});

	// Recuperar la contraseña con el correo ya escrito
	const recuperarUrl = $derived(
		rutaConQuery(resolve('/auth/forgot-password'), { email: email.trim() })
	);

	// Vuelve a la página pedida antes del login solo si es interna y el rol puede abrirla;
	// si no, a la página de inicio del rol
	async function getRedirectAfterLogin(): Promise<string | null> {
		const role = $currentRole;
		if (!role) return null;

		const redirectTo = page.url.searchParams.get('redirectTo');
		if (isSafeRedirect(redirectTo)) {
			const target = await match(redirectTo);
			if (target && canAccessRoute(role, target.id)) return redirectTo;
		}
		return resolveStaticRoute(getHomeRoute(role));
	}

	/** Lleva el foco al campo que hay que corregir, ya con los errores pintados y los campos activos */
	async function enfocar(selector: string) {
		await tick();
		formulario?.querySelector<HTMLInputElement>(selector)?.focus();
	}

	/** El formulario niega con la cabeza cuando no se pudo entrar */
	function sacudir() {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		formulario?.animate(
			{ translate: ['0', '-10px', '8px', '-5px', '3px', '0'] },
			{ duration: 420, easing: 'ease-out' }
		);
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		formError = '';

		const result = validateSchema(signInSchema, { email, password });
		if (!result.success) {
			fieldErrors = result.errors;
			await enfocar('[aria-invalid="true"]');
			return;
		}
		fieldErrors = {};

		isLoading = true;
		try {
			await authStore.login(result.data);
			const destination = await getRedirectAfterLogin();
			if (!destination) {
				// Rol que el frontend no conoce: sin páginas a las que entrar
				await authStore.logout();
				formError = 'Tu cuenta no tiene acceso a este panel.';
				return;
			}
			// destination ya viene resuelto (resolve() o una URL interna validada con isSafeRedirect)
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			await goto(destination, { replace: true });
		} catch (error) {
			formError = errorService.getMessage(error);
		} finally {
			isLoading = false;
		}
		if (formError) {
			sacudir();
			await enfocar('#password');
		}
	}
</script>

<MainLayout title="Iniciar sesión | ME" noIndex canonicalUrl="/auth/sign-in">
	<div class="relative isolate grid min-h-dvh grid-cols-1 overflow-x-clip lg:grid-cols-2">
		<main class="flex min-w-0 flex-col px-5 pt-4 pb-8 sm:px-10">
			<a
				href={resolve('/')}
				class="w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-three dark:focus-visible:outline-dark-three"
			>
				<img
					src={LOGOS_ME.isotipoClaro}
					alt="ME, ir a la página principal"
					width="54"
					height="32"
					class="h-8 w-auto dark:hidden"
				/>
				<img
					src={LOGOS_ME.isotipoOscuro}
					alt="ME, ir a la página principal"
					width="54"
					height="32"
					class="hidden h-8 w-auto dark:block"
				/>
			</a>

			<!-- El logo queda fijo arriba, como en el registro; solo el formulario va centrado -->
			<div class="mx-auto my-auto w-full max-w-[22.5rem] py-4 lg:py-12">
				<MazoTarjetas movil />
				<!-- En el celular, un título corto y sin bajada: el espacio queda para las tarjetas -->
				<h1
					class="font-display text-2xl leading-tight font-semibold tracking-[-0.015em] lg:text-[2rem]"
				>
					Entra a tu panel
				</h1>
				<p class="mt-2 hidden text-[0.9375rem] text-light-two_d lg:block dark:text-dark-two_d">
					Edita tu tarjeta y mira cada cambio antes de publicarlo.
				</p>

				<form
					bind:this={formulario}
					onsubmit={handleSubmit}
					novalidate
					class="mt-5 space-y-5 lg:mt-8"
				>
					{#if reason && !formError}
						<!-- Cambiar la contraseña no es un problema: se informa, no se advierte -->
						<AlertBox variant={reason === 'password' ? 'success' : 'warning'}>
							{SIGN_IN_REASON_MESSAGES[reason]}
						</AlertBox>
					{/if}
					{#if formError}
						<AlertBox variant="error">{formError}</AlertBox>
					{/if}

					<Input
						label="Correo"
						type="email"
						autocomplete="email"
						inputmode="email"
						icon={MailIcon}
						bind:value={email}
						error={fieldErrors.email}
						disabled={isLoading}
						placeholder="tu@correo.com"
					/>
					<div>
						<Input
							id="password"
							label="Contraseña"
							type={showPassword ? 'text' : 'password'}
							autocomplete="current-password"
							icon={LockIcon}
							bind:value={password}
							error={fieldErrors.password}
							disabled={isLoading}
						>
							{#snippet trailing()}
								<button
									type="button"
									onclick={() => (showPassword = !showPassword)}
									aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
									aria-pressed={showPassword}
									class="grid size-9 place-items-center rounded-lg text-light-two_d transition-colors hover:text-light-two focus-visible:outline-2 focus-visible:outline-light-three disabled:cursor-not-allowed disabled:opacity-50 dark:text-dark-two_d dark:hover:text-dark-two dark:focus-visible:outline-dark-three"
									disabled={isLoading}
								>
									{#if showPassword}<EyeOffIcon />{:else}<EyeIcon />{/if}
								</button>
							{/snippet}
						</Input>
						<a
							href={recuperarUrl}
							class="mt-2 ml-auto block w-fit rounded text-sm font-medium text-light-two underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-three dark:text-dark-two dark:focus-visible:outline-dark-three"
						>
							¿Olvidaste tu contraseña?
						</a>
					</div>

					<Button type="submit" variant="accent" size="lg" fullWidth loading={isLoading}>
						Ingresar
					</Button>
				</form>

				<p class="mt-6 text-sm text-light-two_d dark:text-dark-two_d">
					¿Aún no tienes cuenta?
					<a
						href={resolve('/auth/sign-up')}
						class="font-semibold text-light-two underline decoration-light-four underline-offset-4 hover:decoration-light-two dark:text-dark-two dark:decoration-dark-four dark:hover:decoration-dark-two"
					>
						Crea tu tarjeta
					</a>
				</p>
			</div>
		</main>

		<MazoTarjetas />
	</div>
</MainLayout>
