#include "fluide_pbf.h"
#include "solveur_jeu.h"

#include <gdextension_interface.h>
#include <godot_cpp/core/class_db.hpp>
#include <godot_cpp/core/defs.hpp>
#include <godot_cpp/godot.hpp>

using namespace godot;

void initialise_fluide(ModuleInitializationLevel niveau) {
	if (niveau != MODULE_INITIALIZATION_LEVEL_SCENE) return;
	GDREGISTER_CLASS(FluidePBF);
	GDREGISTER_CLASS(SolveurJeu);
}

void termine_fluide(ModuleInitializationLevel niveau) {}

extern "C" {
GDExtensionBool GDE_EXPORT fluide_init(GDExtensionInterfaceGetProcAddress p_get_proc_address, GDExtensionClassLibraryPtr p_library, GDExtensionInitialization *r_initialization) {
	GDExtensionBinding::InitObject init_obj(p_get_proc_address, p_library, r_initialization);
	init_obj.register_initializer(initialise_fluide);
	init_obj.register_terminator(termine_fluide);
	init_obj.set_minimum_library_initialization_level(MODULE_INITIALIZATION_LEVEL_SCENE);
	return init_obj.init();
}
}
