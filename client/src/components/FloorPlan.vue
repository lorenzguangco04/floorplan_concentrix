<script setup>
import { computed } from 'vue';
import GR from './floorplans/GR.vue';
import TwoFL from './floorplans/TwoFL.vue';
import ThreeFL from './floorplans/ThreeFL.vue';
import FourFL from './floorplans/FourFL.vue';
import Site1GroundFloor from './floorplans/Site1GroundFloor.vue';

const props = defineProps({
  floor: { type: String, required: true },
  site: { type: String, required: true }
});

const plans = { GR, '2FL': TwoFL, '3FL': ThreeFL, '4FL': FourFL };
const selectedPlan = computed(() =>
  props.site === 'Site 1' && props.floor === 'GR'
    ? Site1GroundFloor
    : plans[props.floor] || GR
);
</script>

<template>
  <component :is="selectedPlan" />
</template>
