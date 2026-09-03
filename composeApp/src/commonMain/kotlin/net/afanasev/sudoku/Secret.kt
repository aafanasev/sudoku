package net.afanasev.sudoku

/**
 * Marks a property the Sekret compiler plugin replaces with a mask in the generated `toString()`.
 *
 * Declared here rather than pulled from `net.afanasev:sekret-annotation`, which is a JVM-only
 * artifact and so cannot be a commonMain dependency. SOURCE retention means it leaves no trace in
 * the compiled artifact, so nothing is needed at runtime either.
 */
@Target(
    AnnotationTarget.CLASS,
    AnnotationTarget.PROPERTY,
    AnnotationTarget.FIELD,
)
@Retention(AnnotationRetention.SOURCE)
annotation class Secret
