<script lang="ts">
  const networks = [
    [
      "Facebook",
      "M14 22v-9h3l.5-4H14V7c0-1 .4-2 2-2h2V2h-3c-3 0-5 2-5 5v2H7v4h3v9Z",
    ],
    [
      "Instagram",
      "M8 2H16Q22 2 22 8V16Q22 22 16 22H8Q2 22 2 16V8Q2 2 8 2M8 4Q4 4 4 8V16Q4 20 8 20H16Q20 20 20 16V8Q20 4 16 4ZM7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M16 6h2v2h-2Z",
    ],
    [
      "YouTube",
      "M1 12Q1 5 4 5Q12 4 20 5Q23 5 23 12T20 19Q12 20 4 19Q1 19 1 12M10 8V16L17 12Z",
    ],
    [
      "Twitter",
      "M22 5l-2 3q0 13-13 13l-5-2q5 0 6-2l-4-3h2q-4-1-4-5l2 1q-3-3-1-6 4 5 10 5-1-6 5-6l2 1 3-1-2 3Z",
    ],
  ];
</script>

<div>
  {#each networks as [name, path]}<svg
      role="img"
      aria-label={name}
      viewBox="0 0 24 24"
    >
      <path d={path} fill-rule="evenodd" />
    </svg>{/each}
</div>

<style>
  div {
    display: flex;
    justify-content: space-between;
  }
  svg {
    width: 22%;
    height: auto;
    padding: 5%;
    fill: #5c8332;
    border: 1px solid #5c833299;
    border-radius: 50%;
  }
</style>
